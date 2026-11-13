const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const nodemailer = require("nodemailer");

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const entry = line.trim();
    if (!entry || entry.startsWith("#")) return;
    const match = entry.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match || Object.prototype.hasOwnProperty.call(process.env, match[1])) return;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    process.env[match[1]] = value;
  });
}

loadEnvFile(path.join(__dirname, ".env"));

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const GEMINI_VOICE_MODEL = process.env.GEMINI_VOICE_MODEL || "gemini-3.8-live";
const assistantRequests = new Map();
const voiceRequests = new Map();
const publicDir = path.join(__dirname, "public");
const databasePool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "nexora_app",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  enableKeepAlive: true
});
let databaseStore = null;
const passwordResetSecret = process.env.PASSWORD_RESET_SECRET || process.env.ASSISTANT_SESSION_SECRET || "";

app.use(express.json({ limit: "12mb" }));
app.use(express.static(publicDir));

const emptyHub = {
  groups: [],
  posts: [],
  questions: [],
  notes: [],
  subjects: [],
  resources: []
};

const hubSharedKeys = Object.keys(emptyHub);

function emptyStore() {
  return { accounts: {}, sharedHub: structuredClone(emptyHub) };
}

function parseDatabaseJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value;
  try { return JSON.parse(value); } catch { return fallback; }
}

async function initializeDatabase() {
  await databasePool.query("ALTER TABLE accounts ADD COLUMN IF NOT EXISTS email VARCHAR(254) NULL AFTER display_name");
  await databasePool.query(`CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    account_id VARCHAR(48) NOT NULL,
    code_hash CHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    used_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id), KEY password_reset_lookup (account_id, expires_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  const [accounts] = await databasePool.query("SELECT account_id, display_name, email, salt, password_hash, account_data, is_admin, last_login_at, last_seen_at, created_at, updated_at FROM accounts");
  const [states] = await databasePool.query("SELECT state_value FROM app_state WHERE state_key = 'shared_hub' LIMIT 1");
  const store = emptyStore();
  accounts.forEach((row) => {
    store.accounts[row.account_id] = {
      displayName: row.display_name,
      email: row.email || "",
      salt: row.salt,
      passwordHash: row.password_hash,
      data: parseDatabaseJson(row.account_data, createProfile(row.display_name, row.account_id)),
      isAdmin: Boolean(row.is_admin),
      lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
      lastSeenAt: row.last_seen_at ? new Date(row.last_seen_at).toISOString() : null,
      createdAt: new Date(row.created_at).toISOString(),
      updatedAt: new Date(row.updated_at).toISOString()
    };
  });
  store.sharedHub = parseDatabaseJson(states[0]?.state_value, emptyHub);
  databaseStore = normalizeStore(store);
  const accountIdChanges = migrateLegacyAccountIds(databaseStore);
  if (accountIdChanges.size) {
    const connection = await databasePool.getConnection();
    try {
      await connection.beginTransaction();
      for (const [oldId, newId] of accountIdChanges) {
        await connection.query("UPDATE accounts SET account_id = ? WHERE account_id = ?", [newId, oldId]);
      }
      await connection.query("INSERT INTO app_state (state_key, state_value, updated_at) VALUES ('shared_hub', ?, NOW(3)) ON DUPLICATE KEY UPDATE state_value = VALUES(state_value), updated_at = NOW(3)", [JSON.stringify(databaseStore.sharedHub)]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    await persistStore(databaseStore);
  }
}

function readStore() {
  if (!databaseStore) {
    const error = new Error("Database is not ready. Import nexora_app.sql and verify DB_* environment variables.");
    error.status = 503;
    throw error;
  }
  return structuredClone(databaseStore);
}

async function persistStore(store) {
  const connection = await databasePool.getConnection();
  try {
    await connection.beginTransaction();
    for (const [accountId, account] of Object.entries(store.accounts)) {
      await connection.query(
        `INSERT INTO accounts (account_id, display_name, email, salt, password_hash, account_data, is_admin, last_login_at, last_seen_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), email = VALUES(email), salt = VALUES(salt), password_hash = VALUES(password_hash), account_data = VALUES(account_data), is_admin = VALUES(is_admin), last_login_at = VALUES(last_login_at), last_seen_at = VALUES(last_seen_at), updated_at = VALUES(updated_at)`,
        [accountId, account.displayName, account.email || null, account.salt, account.passwordHash, JSON.stringify(account.data), account.isAdmin ? 1 : 0, account.lastLoginAt, account.lastSeenAt, account.createdAt, account.updatedAt]
      );
    }
    await connection.query(
      `INSERT INTO app_state (state_key, state_value, updated_at) VALUES ('shared_hub', ?, NOW(3))
       ON DUPLICATE KEY UPDATE state_value = VALUES(state_value), updated_at = NOW(3)`,
      [JSON.stringify(store.sharedHub)]
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function writeStore(store) {
  databaseStore = normalizeStore(store);
  return persistStore(databaseStore);
}

function accountIdFromName(displayName) {
  return String(displayName || "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\u0600-\u06ff-]/g, "").slice(0, 48);
}

function createAccountId(displayName, accounts) {
  const base = accountIdFromName(displayName).replace(/-+$/g, "").slice(0, 43);
  if (!base) return "";
  let accountId;
  do accountId = `${base}-${crypto.randomInt(1000, 10000)}`;
  while (accounts[accountId]);
  return accountId;
}

function remapAccountReferences(value, changes) {
  if (Array.isArray(value)) return value.map((item) => remapAccountReferences(item, changes));
  if (!value || typeof value !== "object") return value;
  const accountReferenceKeys = new Set(["accountId", "creatorId", "authorId"]);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, accountReferenceKeys.has(key) && changes.has(item) ? changes.get(item) : remapAccountReferences(item, changes)]));
}

function migrateLegacyAccountIds(store) {
  const changes = new Map();
  const taken = new Set(Object.keys(store.accounts));
  Object.entries(store.accounts).forEach(([oldId, account]) => {
    if (/^[a-z0-9\u0600-\u06ff-]+-\d{4}$/.test(oldId)) return;
    const base = accountIdFromName(account.displayName).replace(/-+$/g, "").slice(0, 43) || "student";
    let newId;
    do newId = `${base}-${crypto.randomInt(1000, 10000)}`;
    while (taken.has(newId));
    taken.add(newId);
    changes.set(oldId, newId);
  });
  if (!changes.size) return changes;
  const remappedAccounts = {};
  Object.entries(store.accounts).forEach(([oldId, account]) => {
    const accountId = changes.get(oldId) || oldId;
    remappedAccounts[accountId] = { ...account, data: remapAccountReferences(account.data, changes) };
  });
  store.accounts = remappedAccounts;
  store.sharedHub = remapAccountReferences(store.sharedHub, changes);
  return changes;
}

function normalizeEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function normalizeOtpCode(value) {
  return String(value || "")
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9]/g, "");
}

function hashResetCode(accountId, code) {
  return crypto.createHash("sha256").update(`${accountId}:${code}:${passwordResetSecret}`).digest("hex");
}

function mailTransport() {
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASSWORD || "");
  if (!user || !pass) return null;
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: String(process.env.SMTP_SECURE) === "true", auth: { user, pass } });
  }
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

function uniqueById(items) {
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((item) => {
    if (!item?.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function normalizeGroupMembers(members) {
  const seen = new Set();
  return (Array.isArray(members) ? members : []).reduce((validMembers, member) => {
    const accountId = String(member?.accountId || "").trim();
    if (!accountId || seen.has(accountId)) return validMembers;
    seen.add(accountId);
    validMembers.push({
      ...member,
      accountId,
      displayName: String(member.displayName || "").trim().slice(0, 80),
      progress: Math.min(100, Math.max(0, Number(member.progress) || 0))
    });
    return validMembers;
  }, []);
}

function normalizeGroup(group) {
  const messages = Array.isArray(group?.messages) ? group.messages.filter((message) => message && typeof message === "object" && message.id).slice(-200) : [];
  return { ...(group || {}), members: normalizeGroupMembers(group?.members), messages };
}

function mergeGroupMembers(existingMembers, incomingMembers, accountId, hasIncomingMembers) {
  const members = new Map(normalizeGroupMembers(existingMembers).map((member) => [member.accountId, member]));
  if (!hasIncomingMembers) return [...members.values()];
  const incomingMember = normalizeGroupMembers(incomingMembers).find((member) => member.accountId === accountId);
  if (incomingMember) members.set(accountId, incomingMember);
  else if (accountId) members.delete(accountId);
  return [...members.values()];
}

function normalizeSharedHub(hub = {}) {
  const shared = { ...structuredClone(emptyHub), ...hub };
  hubSharedKeys.forEach((key) => {
    if (key === "subjects") {
      shared.subjects = [...new Set((Array.isArray(shared.subjects) ? shared.subjects : []).map((subject) => String(subject).trim()).filter(Boolean))].slice(0, 7);
      return;
    }
    if (key === "groups") {
      shared.groups = uniqueById(shared.groups).map(normalizeGroup);
      return;
    }
    shared[key] = uniqueById(shared[key]);
  });
  const resourceSubjects = shared.resources.map((resource) => resource.subject || resource.category).filter(Boolean);
  shared.subjects = [...new Set([...(shared.subjects || []), ...resourceSubjects].map((subject) => String(subject).trim()).filter(Boolean))].slice(0, 7);
  return shared;
}

function mergeSharedHub(baseHub, incomingHub, creatorId, deleted = {}) {
  const next = normalizeSharedHub(baseHub);
  hubSharedKeys.forEach((key) => {
    if (key === "subjects") {
      const deletedSubjects = new Set((Array.isArray(deleted.subjects) ? deleted.subjects : []).map((subject) => String(subject).trim()).filter(Boolean));
      next.subjects = [...new Set([...(next.subjects || []), ...(Array.isArray(incomingHub?.subjects) ? incomingHub.subjects : [])].map((subject) => String(subject).trim()).filter(Boolean))]
        .filter((subject) => !deletedSubjects.has(subject))
        .slice(0, 7);
      return;
    }
    const deletedIds = new Set(Array.isArray(deleted[key]) ? deleted[key] : []);
    const existing = new Map(next[key].map((item) => [item.id, item]));
    deletedIds.forEach((id) => existing.delete(id));
    (Array.isArray(incomingHub?.[key]) ? incomingHub[key] : []).forEach((item) => {
      if (!item?.id) return;
      if (deletedIds.has(item.id)) return;
      if (key === "groups") {
        const previous = existing.get(item.id) || {};
        existing.set(item.id, normalizeGroup({
          creatorId: item.creatorId || creatorId,
          ...previous,
          ...item,
          members: mergeGroupMembers(previous.members, item.members, creatorId, Array.isArray(item.members))
        }));
        return;
      }
      existing.set(item.id, { creatorId: item.creatorId || creatorId, ...existing.get(item.id), ...item });
    });
    next[key] = [...existing.values()];
  });
  return normalizeSharedHub(next);
}

function accountHubPersonal(hub = {}) {
  return {
    joinedGroupIds: Array.isArray(hub.joinedGroupIds) ? hub.joinedGroupIds : [],
    likedPostIds: Array.isArray(hub.likedPostIds) ? hub.likedPostIds : [],
    points: Number.isFinite(Number(hub.points)) ? Number(hub.points) : 0,
    badges: Array.isArray(hub.badges) ? hub.badges : ["New Member"],
    unlocked: Array.isArray(hub.unlocked) ? hub.unlocked : []
  };
}

function mergeAccountHub(accountHub, sharedHub) {
  return { ...normalizeSharedHub(sharedHub), ...accountHubPersonal(accountHub) };
}

function normalizeStore(store = emptyStore()) {
  const normalized = { accounts: store.accounts || {}, sharedHub: normalizeSharedHub(store.sharedHub) };
  Object.entries(normalized.accounts).forEach(([accountId, account]) => {
    const hub = account?.data?.hub;
    if (hub) {
      normalized.sharedHub = mergeSharedHub(normalized.sharedHub, hub, accountId);
      account.data.hub = accountHubPersonal(hub);
    }
  });
  Object.entries(normalized.accounts).forEach(([accountId, account]) => {
    const joinedGroupIds = account?.data?.hub?.joinedGroupIds || [];
    const displayName = String(account?.displayName || accountId).trim();
    joinedGroupIds.forEach((groupId) => {
      const group = normalized.sharedHub.groups.find((item) => item.id === groupId);
      if (!group || group.members.some((member) => member.accountId === accountId)) return;
      group.members.push({ accountId, displayName, progress: 0 });
    });
  });
  const accountNames = new Map(Object.entries(normalized.accounts).map(([accountId, account]) => [accountId, String(account?.displayName || accountId).trim()]));
  normalized.sharedHub.groups.forEach((group) => {
    group.members.forEach((member) => {
      if (!member.displayName) member.displayName = accountNames.get(member.accountId) || member.accountId;
    });
  });
  return normalized;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(String(password), salt, 100000, 32, "sha256").toString("hex");
  return { salt, hash };
}

function verifyPassword(password, account) {
  const { hash } = hashPassword(password, account.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(account.passwordHash, "hex"));
}

function createAccountToken(accountId, account) {
  const payload = Buffer.from(JSON.stringify({ accountId, expiresAt: Date.now() + 12 * 60 * 60 * 1000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", account.passwordHash).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function requireAccountToken(req, res, next) {
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return res.status(401).json({ message: "Sign in again to use the assistant." });

  let decoded;
  try {
    decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return res.status(401).json({ message: "Your session is invalid. Sign in again." });
  }
  const accountId = accountIdFromName(decoded?.accountId);
  const account = readStore().accounts[accountId];
  if (!account || !Number.isFinite(decoded?.expiresAt) || decoded.expiresAt <= Date.now()) {
    return res.status(401).json({ message: "Your session expired. Sign in again." });
  }
  const expected = crypto.createHmac("sha256", account.passwordHash).update(payload).digest("base64url");
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
    return res.status(401).json({ message: "Your session is invalid. Sign in again." });
  }
  req.assistantAccountId = accountId;
  req.isAdmin = Boolean(account.isAdmin);
  next();
}

function createProfile(displayName, accountId) {
  return {
    user: {
      accountId,
      displayName,
      profile: { displayName, age: "", country: "", educationLevel: "" },
      points: 0,
      badges: ["Student learner"],
      streak: 1,
      goals: [],
      roadmap: [],
      assessments: {},
      accessibility: { fontScale: 1, highContrast: false, readingMode: false }
    },
    sis: { goals: [], sessions: [], tasks: [], timerLogs: [], activityDates: [], unlocked: [] },
    hub: { groups: [], joinedGroupIds: [], posts: [], questions: [], notes: [], subjects: [], resources: [], points: 0, badges: ["New Member"], unlocked: [] },
    inc: null,
    assistantChats: [],
    voiceConversations: []
  };
}

function assistantRateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 60_000;
  const limit = 10;
  const address = req.ip || req.socket.remoteAddress || "unknown";
  const timestamps = (assistantRequests.get(address) || []).filter((timestamp) => now - timestamp < windowMs);
  if (timestamps.length >= limit) return res.status(429).json({ message: "Too many assistant requests. Please wait a minute and try again." });
  timestamps.push(now);
  assistantRequests.set(address, timestamps);
  next();
}

function getAccountForAssistant(accountId, res) {
  const normalizedId = accountIdFromName(accountId);
  const store = readStore();
  const account = store.accounts[normalizedId];
  if (!account) {
    res.status(404).json({ message: "Account not found." });
    return null;
  }
  account.data.assistantChats = Array.isArray(account.data.assistantChats) ? account.data.assistantChats : [];
  return { normalizedId, account, store };
}

function getAccountForVoice(accountId, res) {
  const record = getAccountForAssistant(accountId, res);
  if (!record) return null;
  record.account.data.voiceConversations = Array.isArray(record.account.data.voiceConversations)
    ? record.account.data.voiceConversations
    : [];
  return record;
}

function voiceRateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 60_000;
  const limit = 6;
  const address = req.ip || req.socket.remoteAddress || "unknown";
  const timestamps = (voiceRequests.get(address) || []).filter((timestamp) => now - timestamp < windowMs);
  if (timestamps.length >= limit) return res.status(429).json({ message: "Too many voice assistant requests. Please wait a minute and try again." });
  timestamps.push(now);
  voiceRequests.set(address, timestamps);
  next();
}

function normalizedVoiceModel() {
  return /^[A-Za-z0-9._-]{1,100}$/.test(GEMINI_VOICE_MODEL) ? GEMINI_VOICE_MODEL : "gemini-3.8-live";
}

const voiceActionDeclarations = [
  {
    name: "navigate",
    description: "Immediately open the requested existing NEXORA page or section. You MUST call this function for every navigation request instead of saying you cannot navigate. Use voice for the Voice Assistant and platforms for the dashboard. Arabic mappings: مركز الطلاب=student_hub, خريطة المستقبل=future_map, البقاء في المدرسة=stay_in_school, التعلم الشامل=inclusive_learning, المساعد الشخصي=personal_assistant, المساعد الصوتي=voice, تفاصيل الحساب/الحساب=profile, الرئيسية=home. English mappings: Student Hub=student_hub, Future Map=future_map, Stay in School=stay_in_school, Inclusive Learning=inclusive_learning, Personal Assistant=personal_assistant, Voice Assistant=voice, account details/profile=profile, home=home.",
    parameters: {
      type: "OBJECT",
      properties: {
        target: {
          type: "STRING",
          enum: [
            "home", "platforms", "future_map", "stay_in_school", "student_hub",
            "inclusive_learning", "personal_assistant", "voice", "profile",
            "future", "school", "stay_school", "hub", "assistant", "inclusive",
            "study_goals", "weekly_planner", "study_tasks", "study_progress",
            "study_timer", "achievements",
            "hub_groups", "hub_posts", "hub_questions", "hub_notes", "hub_resources",
            "hub_rewards", "future_assessment", "future_roadmap",
            "inclusive_settings", "inclusive_color_themes"
          ]
        }
      },
      required: ["target"]
    }
  },
  {
    name: "set_theme",
    description: "Change the existing NEXORA color theme.",
    parameters: {
      type: "OBJECT",
      properties: { theme: { type: "STRING", enum: ["dark", "light"] } },
      required: ["theme"]
    }
  },
  {
    name: "set_language",
    description: "Change the existing NEXORA website language.",
    parameters: {
      type: "OBJECT",
      properties: { language: { type: "STRING", enum: ["ar", "en"] } },
      required: ["language"]
    }
  },
  {
    name: "set_accessibility",
    description: "Change existing accessibility controls: font size, high contrast, reading mode, dyslexia-friendly mode, or color-blind theme. Call this immediately when the user asks to change any of them.",
    parameters: {
      type: "OBJECT",
      properties: {
        font_scale: { type: "NUMBER", description: "Font scale from 0.85 to 1.6. For example 1.2 means 120%." },
        font_action: { type: "STRING", enum: ["increase", "decrease", "reset"] },
        high_contrast: { type: "BOOLEAN" },
        reading_mode: { type: "BOOLEAN" },
        dyslexia_mode: { type: "BOOLEAN" },
        color_theme: { type: "STRING", enum: ["default", "protanopia", "deuteranopia", "tritanopia"] }
      }
    }
  },
  {
    name: "manage_account",
    description: "Open account profile or request logout. Logout always requires the user's explicit confirmation.",
    parameters: {
      type: "OBJECT",
      properties: {
        action: { type: "STRING", enum: ["open_profile", "logout"] }
      },
      required: ["action"]
    }
  }
];

function getVoiceInstructions(language, displayName) {
  const arabic = language === "ar";
  return [
    "You are NEXORA, the Voice Assistant inside the NEXORA educational platform.",
    arabic
      ? `Speak natural Egyptian Arabic. The logged-in account display name is "${displayName}". If the user says "أهلا نكسورا" or "إزيك نكسورا", respond exactly: "أهلا ${displayName}، أقدر أساعدك في إيه النهاردة؟"`
      : 'Speak natural English. If the user says "Hey Nexora", respond exactly: "Yes, sir! How can I help you today?"',
    "Be friendly, concise, and helpful. Follow the selected website language. Answer general questions directly and do not say you are unable to help unless a real error occurs. Always answer with spoken audio; the text transcript is only a caption.",
    "Use a warm, natural female voice with human-like pacing, short pauses, expressive but subtle emphasis, and clear pronunciation. Do not sound robotic or read punctuation aloud.",
    "For every request to open, go to, show, enter, or navigate to any NEXORA page or section, you MUST call navigate with the matching target. Do not merely explain that you can navigate and do not refuse. Wait for the function result, then confirm it briefly.",
    "For every request to change the website theme, language, font size, contrast, reading mode, dyslexia mode, or color theme, immediately call set_theme, set_language, or set_accessibility. Never say that these controls are unavailable.",
    "Use manage_account for profile or logout requests. For logout, the function will require confirmation; ask the user to say yes or no and do not claim that logout happened before confirmation.",
    "Examples: 'افتح مركز الطلاب' -> navigate({target:'student_hub'}); 'افتح تفاصيل الحساب' -> navigate({target:'profile'}); 'open Student Hub' -> navigate({target:'student_hub'}); 'open account details' -> navigate({target:'profile'}).",
    "You may use only the declared NEXORA navigation, theme, and language functions. Never claim an action succeeded unless the client returns a success response.",
    "Never execute or generate JavaScript, shell commands, SQL, arbitrary URLs, or unrestricted API requests. Ask for confirmation before any irreversible action; no irreversible actions are currently available."
  ].join("\n");
}

function createVoiceTokenHandler(req, res) {
  const apiKey = process.env.GEMINI_VOICE_API_KEY;
  if (!apiKey) return res.status(503).json({ message: "The Voice Assistant is not configured yet. Add GEMINI_VOICE_API_KEY to the server environment." });
  const language = req.body?.language === "ar" ? "ar" : req.body?.language === "en" ? "en" : null;
  if (!language) return res.status(400).json({ message: "Choose Arabic or English before connecting the Voice Assistant." });
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  const displayName = String(record.account.displayName || record.normalizedId).trim().slice(0, 80);
  const model = normalizedVoiceModel();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 20 * 60 * 1000).toISOString();
  const newSessionExpireTime = new Date(now.getTime() + 5 * 60 * 1000).toISOString();

  fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      uses: 1,
      expireTime: expiresAt,
      newSessionExpireTime
    }),
    signal: AbortSignal.timeout(10_000)
  })
    .then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.name !== "string") {
        console.error("Gemini voice token request failed:", response.status, result?.error?.message || response.statusText);
        return res.status(502).json({ message: "Could not create a secure Voice Assistant connection." });
      }
      res.json({
        token: result.name,
        model,
        systemInstruction: getVoiceInstructions(language, displayName),
        actionDeclarations: voiceActionDeclarations
      });
    })
    .catch((error) => {
      console.error("Gemini voice token request failed:", error.message);
      res.status(502).json({ message: "Could not reach Gemini to create a Voice Assistant connection." });
    });
}

function loadVoiceConversationsHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  res.json({ conversations: record.account.data.voiceConversations });
}

async function saveVoiceConversationHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  const body = req.body || {};
  const id = String(body.id || "");
  const title = String(body.title || "").trim();
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!/^[\w-]{1,100}$/.test(id) || !title || title.length > 120 || messages.length > 500) {
    return res.status(400).json({ message: "Invalid voice conversation." });
  }
  const safeMessages = messages.map((message) => ({
    role: message?.role === "assistant" ? "assistant" : "user",
    content: String(message?.content || "").trim().slice(0, 4000),
    createdAt: String(message?.createdAt || new Date().toISOString())
  })).filter((message) => message.content);
  const now = new Date().toISOString();
  const conversation = { id, title, messages: safeMessages, updatedAt: now };
  const conversations = record.account.data.voiceConversations;
  const existingIndex = conversations.findIndex((item) => item.id === id);
  if (existingIndex >= 0) conversations[existingIndex] = conversation;
  else conversations.unshift(conversation);
  record.account.updatedAt = now;
  await writeStore(record.store);
  res.status(existingIndex >= 0 ? 200 : 201).json({ conversation });
}

async function deleteVoiceConversationHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  const id = String(req.params.conversationId || "");
  const conversations = record.account.data.voiceConversations;
  if (!conversations.some((item) => item.id === id)) return res.status(404).json({ message: "Voice conversation not found." });
  record.account.data.voiceConversations = conversations.filter((item) => item.id !== id);
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function clearVoiceConversationsHandler(req, res) {
  const record = getAccountForVoice(req.assistantAccountId, res);
  if (!record) return;
  record.account.data.voiceConversations = [];
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

function loadAssistantChatsHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  res.json({ chats: record.account.data.assistantChats });
}

async function deleteAssistantChatsHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  record.account.data.assistantChats = [];
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function deleteAssistantChatHandler(req, res) {
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  const chatId = String(req.params.chatId || "");
  const chats = record.account.data.assistantChats;
  if (!chats.some((chat) => chat.id === chatId)) return res.status(404).json({ message: "Conversation not found." });
  record.account.data.assistantChats = chats.filter((chat) => chat.id !== chatId);
  record.account.updatedAt = new Date().toISOString();
  await writeStore(record.store);
  res.json({ ok: true });
}

async function assistantChatHandler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ message: "The AI assistant is not configured yet. Add GEMINI_API_KEY to the server environment." });

  const { chatId, message, files } = req.body || {};
  const record = getAccountForAssistant(req.assistantAccountId, res);
  if (!record) return;
  if (typeof chatId !== "string" || !/^[\w-]{1,80}$/.test(chatId)) {
    return res.status(400).json({ message: "Invalid conversation ID." });
  }
  if (typeof message !== "string" || !message.trim() || message.length > 4000) {
    return res.status(400).json({ message: "Enter a message of up to 4,000 characters." });
  }
  if (!Array.isArray(files) || files.length > 3) {
    return res.status(400).json({ message: "Attach up to 3 supported files per message." });
  }

  let totalFileBytes = 0;
  const fileParts = [];
  const fileMetadata = [];
  for (const file of files) {
    if (!file || typeof file.name !== "string" || typeof file.mimeType !== "string" || typeof file.data !== "string") {
      return res.status(400).json({ message: "An attached file is invalid." });
    }
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.mimeType)) {
      return res.status(400).json({ message: "Only PDF, JPEG, PNG, and WebP files are supported." });
    }
    if (file.data.length > 8_400_000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(file.data)) {
      return res.status(400).json({ message: "An attached file is invalid or too large." });
    }
    const buffer = Buffer.from(file.data, "base64");
    totalFileBytes += buffer.length;
    if (totalFileBytes > 6 * 1024 * 1024) {
      return res.status(400).json({ message: "The total attachment size must be 6 MB or less." });
    }
    fileParts.push({ inlineData: { mimeType: file.mimeType, data: buffer.toString("base64") } });
    fileMetadata.push({ name: file.name.slice(0, 160), mimeType: file.mimeType });
  }

  const chats = record.account.data.assistantChats;
  let chat = chats.find((item) => item.id === chatId);
  if (!chat) {
    chat = { id: chatId, title: message.trim().slice(0, 80), messages: [], updatedAt: new Date().toISOString() };
    chats.unshift(chat);
  }

  const history = chat.messages.slice(-40).map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }]
  }));
  const contents = [...history, {
    role: "user",
    parts: [{ text: message.trim() }, ...fileParts]
  }];
  const model = /^[A-Za-z0-9._-]{1,100}$/.test(GEMINI_MODEL) ? GEMINI_MODEL : "gemini-3.5-flash-lite";

  let response;
  let result;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "Your name is NEXORA. You are the Personal Assistant in the NEXORA learning platform. When users greet you (for example: أهلا، اهلا، مرحبا، hi, or hello), greet them warmly and introduce yourself as NEXORA, using the language of the user's greeting. Do not call yourself 'Personal Assistant' or 'المساعد الشخصي'. Continue answering the user's request naturally."
          }]
        },
        contents,
        generationConfig: { maxOutputTokens: 2048, temperature: 0.7 }
      })
    });
  } catch (error) {
    console.error("Gemini API request failed:", error);
    res.status(502).json({ message: "Could not reach Gemini. Please try again shortly." });
    return;
  }
  try {
    result = await response.json();
  } catch (error) {
    console.error("Gemini returned an invalid response:", error);
    return res.status(502).json({ message: "Gemini returned an invalid response. Please try again." });
  }
  if (!response.ok) {
    console.error("Gemini API request failed:", response.status, result?.error?.message || response.statusText);
    return res.status(502).json({ message: "Gemini could not process the request. Check the model, API key, and quota." });
  }

  const reply = (result.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("")
    .trim();
  if (!reply) return res.status(502).json({ message: "Gemini returned an empty response. Please try again." });

  const isGreeting = /^(?:[\s,!.؟،؛]*)(?:السلام\s+عليكم|سلام\s+عليكم|مرحبا|مرحباً|أهلا|اهلا|أهلًا|هاي|ازيك|صباح\s+الخير|مساء\s+الخير|hello|hi|hey|greetings|good\s+morning|good\s+evening)(?=$|[\s,!.؟،؛])/iu.test(message);
  const arabicGreeting = /[\u0600-\u06ff]/u.test(message);
  const selfIntroduction = arabicGreeting ? "أنا نكسورا." : "I'm NEXORA.";
  const alreadyIntroduced = /(?:أنا نكسورا|انا نكسورا|نكسورا|I am NEXORA|I'm NEXORA|NEXORA)/iu.test(reply);
  const finalReply = isGreeting && !alreadyIntroduced
    ? `${selfIntroduction} ${reply}`
    : reply;

  const now = new Date().toISOString();
  chat.messages.push(
    { role: "user", content: message.trim(), attachments: fileMetadata, createdAt: now },
    { role: "assistant", content: finalReply, attachments: [], createdAt: now }
  );
  chat.updatedAt = now;
  record.account.updatedAt = now;
  try {
    await writeStore(record.store);
  } catch (error) {
    console.error("Could not save the assistant conversation:", error);
    return res.status(500).json({ message: "Gemini replied, but the conversation could not be saved." });
  }
  res.json({ chat });
}

async function loginHandler(req, res) {
  const displayName = String(req.body.displayName || "").trim();
  const password = String(req.body.password || "");
  const requestedAccountId = accountIdFromName(req.body.accountId || displayName);

  if (password.length < 4 || !requestedAccountId || (req.authMode === "register" && displayName.length < 2)) {
    return res.status(400).json({ message: "Enter the required account details and a password of at least 4 characters." });
  }

  const store = readStore();
  let accountId = requestedAccountId;
  let existing = store.accounts[accountId];
  if (!existing && req.authMode === "login") {
    const administrator = Object.entries(store.accounts).find(([, account]) => account.isAdmin && accountIdFromName(account.displayName) === requestedAccountId);
    if (administrator) {
      [accountId, existing] = administrator;
    }
  }

  if (existing) {
    if (req.authMode === "register") {
      return res.status(409).json({ message: "An account with this name already exists. Please sign in." });
    }
    if (!verifyPassword(password, existing)) {
      return res.status(401).json({ message: "Wrong password for this account." });
    }
    const now = new Date().toISOString();
    existing.lastLoginAt = now;
    existing.lastSeenAt = now;
    existing.updatedAt = now;
    await writeStore(store);
    return res.json({
      accountId,
      displayName: existing.displayName,
      recoveryEmail: existing.email || "",
      isAdmin: Boolean(existing.isAdmin),
      token: createAccountToken(accountId, existing),
      data: { ...existing.data, hub: mergeAccountHub(existing.data.hub, store.sharedHub) }
    });
  }

  if (req.authMode !== "register") {
    return res.status(404).json({ message: "No account was found with this account ID. Create an account first." });
  }

  const email = normalizeEmail(req.body.email);
  if (!email) return res.status(400).json({ message: "Enter a valid Gmail address for password recovery." });
  if (Object.values(store.accounts).some((account) => account.email === email)) {
    return res.status(409).json({ message: "This Gmail address is already linked to another account." });
  }

  accountId = createAccountId(displayName, store.accounts);
  if (!accountId) return res.status(400).json({ message: "Enter a valid account display name." });

  const passwordData = hashPassword(password);
  const data = createProfile(displayName, accountId);
  store.accounts[accountId] = {
    displayName,
    email,
    salt: passwordData.salt,
    passwordHash: passwordData.hash,
    data,
    isAdmin: false,
    lastLoginAt: new Date().toISOString(),
    lastSeenAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  await writeStore(store);
  res.status(201).json({ accountId, displayName, recoveryEmail: email, isAdmin: Boolean(store.accounts[accountId].isAdmin), token: createAccountToken(accountId, store.accounts[accountId]), data });
}

async function requestPasswordResetHandler(req, res) {
  const accountId = accountIdFromName(req.body.accountId);
  const email = normalizeEmail(req.body.email);
  const account = readStore().accounts[accountId];
  if (!accountId || !email || !account || account.email !== email) {
    return res.status(400).json({ message: "The account ID and Gmail address do not match a registered account." });
  }
  const transporter = mailTransport();
  if (!transporter || !passwordResetSecret) return res.status(503).json({ message: "Password recovery email is not configured yet. Ask the administrator to add SMTP settings and a reset secret." });

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await databasePool.query("DELETE FROM password_reset_tokens WHERE account_id = ? OR expires_at < NOW(3)", [accountId]);
  await databasePool.query("INSERT INTO password_reset_tokens (account_id, code_hash, expires_at) VALUES (?, ?, ?)", [accountId, hashResetCode(accountId, code), expiresAt]);
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: email,
      subject: "NEXORA password reset code",
      text: `Your NEXORA password reset code is ${code}. It expires in 10 minutes. If you did not request this code, ignore this email.`
    });
  } catch (error) {
    await databasePool.query("DELETE FROM password_reset_tokens WHERE account_id = ?", [accountId]);
    console.error("Could not send password reset email:", error.message);
    return res.status(502).json({ message: "The reset code could not be sent. Check the SMTP settings and try again." });
  }
  res.json({ ok: true, message: "A six-digit code was sent to your Gmail address." });
}

async function confirmPasswordResetHandler(req, res) {
  const accountId = accountIdFromName(req.body.accountId);
  const code = normalizeOtpCode(req.body.code);
  const password = String(req.body.password || "");
  if (!accountId || code.length !== 6 || password.length < 4) return res.status(400).json({ message: "Enter your account ID, the six-digit code, and a password of at least 4 characters." });
  const [tokens] = await databasePool.query("SELECT id FROM password_reset_tokens WHERE account_id = ? AND code_hash = ? AND used_at IS NULL AND expires_at > NOW(3) ORDER BY id DESC LIMIT 1", [accountId, hashResetCode(accountId, code)]);
  if (!tokens.length) return res.status(400).json({ message: "This reset code is invalid or has expired." });
  const store = readStore();
  const account = store.accounts[accountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  const passwordData = hashPassword(password);
  account.salt = passwordData.salt;
  account.passwordHash = passwordData.hash;
  account.updatedAt = new Date().toISOString();
  await databasePool.query("UPDATE password_reset_tokens SET used_at = NOW(3) WHERE id = ?", [tokens[0].id]);
  await writeStore(store);
  res.json({ ok: true, message: "Password changed. You can sign in now." });
}

async function saveAccountHandler(req, res) {
  const accountId = accountIdFromName(req.params.accountId);
  if (accountId !== req.assistantAccountId) return res.status(403).json({ message: "You can only save your own account." });
  const store = readStore();
  const account = store.accounts[accountId];

  if (!account) return res.status(404).json({ message: "Account not found." });

  account.data = {
    user: req.body.user || account.data.user,
    sis: req.body.sis || account.data.sis,
    hub: accountHubPersonal(req.body.hub || account.data.hub),
    inc: req.body.inc ?? account.data.inc,
    assistantChats: Array.isArray(account.data.assistantChats) ? account.data.assistantChats : [],
    voiceConversations: Array.isArray(account.data.voiceConversations) ? account.data.voiceConversations : []
  };
  account.updatedAt = new Date().toISOString();
  await writeStore(store);
  res.json({ ok: true, updatedAt: account.updatedAt });
}

async function accountHeartbeatHandler(req, res) {
  const store = readStore();
  const account = store.accounts[req.assistantAccountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  account.lastSeenAt = new Date().toISOString();
  account.updatedAt = account.lastSeenAt;
  await writeStore(store);
  res.json({ ok: true });
}

async function updateRecoveryEmailHandler(req, res) {
  const email = normalizeEmail(req.body.email);
  if (!email) return res.status(400).json({ message: "Enter a valid Gmail address." });
  const store = readStore();
  if (Object.entries(store.accounts).some(([accountId, account]) => accountId !== req.assistantAccountId && account.email === email)) {
    return res.status(409).json({ message: "This Gmail address is already linked to another account." });
  }
  const account = store.accounts[req.assistantAccountId];
  if (!account) return res.status(404).json({ message: "Account not found." });
  account.email = email;
  account.updatedAt = new Date().toISOString();
  await writeStore(store);
  res.json({ ok: true, email });
}

function adminOverviewHandler(req, res) {
  if (!req.isAdmin) return res.status(403).json({ message: "Administrator access is required." });
  const now = Date.now();
  const activeWindow = 15 * 60 * 1000;
  const accounts = Object.entries(readStore().accounts).map(([accountId, account]) => {
    const lastSeen = account.lastSeenAt ? new Date(account.lastSeenAt).getTime() : 0;
    const user = account.data?.user || {};
    const sis = account.data?.sis || {};
    const hub = account.data?.hub || {};
    const completedGoals = (Array.isArray(sis.goals) ? sis.goals : []).filter((goal) => goal?.completed).length;
    const completedTasks = (Array.isArray(sis.tasks) ? sis.tasks : []).filter((task) => task?.completed).length;
    const studyMinutes = (Array.isArray(sis.timerLogs) ? sis.timerLogs : []).reduce((total, item) => total + (Number(item?.minutes) || 0), 0);
    const learningPoints = Number(user.points) || 0;
    const schoolPoints = Number(sis.points) || 0;
    const communityPoints = Number(hub.points) || 0;
    return {
      accountId,
      displayName: account.displayName,
      isActive: Number.isFinite(lastSeen) && now - lastSeen <= activeWindow,
      lastLoginAt: account.lastLoginAt || null,
      lastSeenAt: account.lastSeenAt || null,
      createdAt: account.createdAt,
      progress: {
        totalPoints: learningPoints + schoolPoints + communityPoints,
        learningPoints,
        schoolPoints,
        communityPoints,
        completedGoals,
        completedTasks,
        studyHours: Math.round((studyMinutes / 60) * 10) / 10,
        streak: Number(user.streak) || 0
      }
    };
  }).sort((a, b) => Number(b.isActive) - Number(a.isActive) || String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")));
  res.json({ totalAccounts: accounts.length, activeAccounts: accounts.filter((account) => account.isActive).length, inactiveAccounts: accounts.filter((account) => !account.isActive).length, accounts });
}

async function deleteAccountHandler(req, res) {
  if (!req.isAdmin) return res.status(403).json({ message: "Administrator access is required." });
  const accountId = accountIdFromName(req.params.accountId);
  if (!accountId || accountId === req.assistantAccountId || databaseStore?.accounts?.[accountId]?.isAdmin) {
    return res.status(400).json({ message: "The administrator account cannot be deleted." });
  }
  if (!databaseStore?.accounts?.[accountId]) return res.status(404).json({ message: "Account not found." });
  const [result] = await databasePool.query("DELETE FROM accounts WHERE account_id = ?", [accountId]);
  if (!result.affectedRows) return res.status(404).json({ message: "Account not found." });
  delete databaseStore.accounts[accountId];
  res.json({ ok: true, accountId });
}

function loadHubHandler(req, res) {
  const store = readStore();
  res.json({ hub: normalizeSharedHub(store.sharedHub) });
}

async function saveHubHandler(req, res) {
  const store = readStore();
  const creatorId = accountIdFromName(req.body.accountId || req.body.creatorId || "");
  store.sharedHub = mergeSharedHub(store.sharedHub, req.body.hub || {}, creatorId || "shared", req.body.deleted || {});
  await writeStore(store);
  res.json({ ok: true, hub: store.sharedHub, updatedAt: new Date().toISOString() });
}

const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

app.post("/api/auth/login", (req, res, next) => { req.authMode = "login"; loginHandler(req, res).catch(next); });
app.post("/auth/login", (req, res, next) => { req.authMode = "login"; loginHandler(req, res).catch(next); });
app.post("/api/auth/register", (req, res, next) => { req.authMode = "register"; loginHandler(req, res).catch(next); });
app.post("/auth/register", (req, res, next) => { req.authMode = "register"; loginHandler(req, res).catch(next); });
app.post("/api/auth/password-reset/request", asyncHandler(requestPasswordResetHandler));
app.post("/api/auth/password-reset/confirm", asyncHandler(confirmPasswordResetHandler));
app.post("/api/accounts/:accountId/save", requireAccountToken, asyncHandler(saveAccountHandler));
app.post("/accounts/:accountId/save", requireAccountToken, asyncHandler(saveAccountHandler));
app.post("/api/accounts/heartbeat", requireAccountToken, asyncHandler(accountHeartbeatHandler));
app.post("/api/accounts/recovery-email", requireAccountToken, asyncHandler(updateRecoveryEmailHandler));
app.get("/api/admin/overview", requireAccountToken, adminOverviewHandler);
app.delete("/api/admin/accounts/:accountId", requireAccountToken, asyncHandler(deleteAccountHandler));
app.get("/api/hub", loadHubHandler);
app.get("/hub", loadHubHandler);
app.post("/api/hub", asyncHandler(saveHubHandler));
app.post("/hub", asyncHandler(saveHubHandler));
app.get("/api/assistant/chats", requireAccountToken, loadAssistantChatsHandler);
app.delete("/api/assistant/chats", requireAccountToken, asyncHandler(deleteAssistantChatsHandler));
app.delete("/api/assistant/chats/:chatId", requireAccountToken, asyncHandler(deleteAssistantChatHandler));
app.post("/api/assistant/chat", requireAccountToken, assistantRateLimit, asyncHandler(assistantChatHandler));
app.post("/api/voice/token", requireAccountToken, voiceRateLimit, createVoiceTokenHandler);
app.get("/api/voice/conversations", requireAccountToken, loadVoiceConversationsHandler);
app.post("/api/voice/conversations", requireAccountToken, asyncHandler(saveVoiceConversationHandler));
app.delete("/api/voice/conversations", requireAccountToken, asyncHandler(clearVoiceConversationsHandler));
app.delete("/api/voice/conversations/:conversationId", requireAccountToken, asyncHandler(deleteVoiceConversationHandler));

app.use("/api", (req, res) => {
  res.status(404).json({ message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (!req.path.startsWith("/api")) return next(error);
  console.error(error);
  const status = Number(error?.status || error?.statusCode) || (error?.type === "entity.parse.failed" ? 400 : 500);
  res.status(status).json({ message: "Server error while processing the account request.", detail: error.message });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

if (require.main === module) {
  initializeDatabase()
    .then(() => app.listen(PORT, () => {
      console.log(`NEXORA is running locally at http://localhost:${PORT}`);
    }))
    .catch((error) => {
      console.error("NEXORA could not connect to MySQL. Import nexora_app.sql and check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME.", error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
