const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, "public");
const bundledDataDir = path.join(__dirname, "data");
const bundledAccountsFile = path.join(bundledDataDir, "accounts.json");
const writableDataDir = process.env.NEXORA_DATA_DIR || path.join(os.tmpdir(), "nexora-data");
const writableAccountsFile = path.join(writableDataDir, "accounts.json");
const preferWritableStore = Boolean(process.env.VERCEL || process.env.NEXORA_DATA_DIR);
let activeAccountsFile = bundledAccountsFile;

app.use(express.json({ limit: "1mb" }));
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

function isWritableError(error) {
  return ["EROFS", "EACCES", "EPERM", "ENOENT"].includes(error?.code);
}

function ensureWritableStore(seedStore = emptyStore()) {
  fs.mkdirSync(writableDataDir, { recursive: true });
  if (!fs.existsSync(writableAccountsFile)) {
    fs.writeFileSync(writableAccountsFile, JSON.stringify(seedStore, null, 2));
  }
  activeAccountsFile = writableAccountsFile;
}

function ensureStore() {
  if (preferWritableStore && fs.existsSync(writableAccountsFile)) {
    activeAccountsFile = writableAccountsFile;
    return;
  }

  try {
    if (!fs.existsSync(bundledDataDir)) fs.mkdirSync(bundledDataDir, { recursive: true });
    if (!fs.existsSync(bundledAccountsFile)) fs.writeFileSync(bundledAccountsFile, JSON.stringify(emptyStore(), null, 2));
    activeAccountsFile = bundledAccountsFile;
    if (preferWritableStore) ensureWritableStore(readStoreFile(bundledAccountsFile));
  } catch (error) {
    if (!isWritableError(error)) throw error;
    ensureWritableStore(readStoreFile(bundledAccountsFile));
  }
}

function readStoreFile(file) {
  try {
    if (!fs.existsSync(file)) return emptyStore();
    return normalizeStore(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch {
    return emptyStore();
  }
}

function readStore() {
  ensureStore();
  return readStoreFile(activeAccountsFile);
}

function writeStore(store) {
  ensureStore();
  try {
    fs.writeFileSync(activeAccountsFile, JSON.stringify(store, null, 2));
  } catch (error) {
    if (!isWritableError(error) || activeAccountsFile === writableAccountsFile) throw error;
    ensureWritableStore(store);
    fs.writeFileSync(writableAccountsFile, JSON.stringify(store, null, 2));
  }
}

function accountIdFromName(displayName) {
  return String(displayName || "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\u0600-\u06ff-]/g, "").slice(0, 48);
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
  return { ...(group || {}), members: normalizeGroupMembers(group?.members) };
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
    inc: null
  };
}

function loginHandler(req, res) {
  const displayName = String(req.body.displayName || "").trim();
  const password = String(req.body.password || "");
  const accountId = accountIdFromName(displayName);

  if (displayName.length < 2 || password.length < 4 || !accountId) {
    return res.status(400).json({ message: "Enter a name and a password of at least 4 characters." });
  }

  const store = readStore();
  const existing = store.accounts[accountId];

  if (existing) {
    if (!verifyPassword(password, existing)) {
      return res.status(401).json({ message: "Wrong password for this account." });
    }
    return res.json({ accountId, displayName: existing.displayName, data: { ...existing.data, hub: mergeAccountHub(existing.data.hub, store.sharedHub) } });
  }

  const passwordData = hashPassword(password);
  const data = createProfile(displayName, accountId);
  store.accounts[accountId] = {
    displayName,
    salt: passwordData.salt,
    passwordHash: passwordData.hash,
    data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  writeStore(store);
  res.status(201).json({ accountId, displayName, data });
}

function saveAccountHandler(req, res) {
  const accountId = accountIdFromName(req.params.accountId);
  const store = readStore();
  const account = store.accounts[accountId];

  if (!account) return res.status(404).json({ message: "Account not found." });

  account.data = {
    user: req.body.user || account.data.user,
    sis: req.body.sis || account.data.sis,
    hub: accountHubPersonal(req.body.hub || account.data.hub),
    inc: req.body.inc ?? account.data.inc
  };
  account.updatedAt = new Date().toISOString();
  writeStore(store);
  res.json({ ok: true, updatedAt: account.updatedAt });
}

function loadHubHandler(req, res) {
  const store = readStore();
  res.json({ hub: normalizeSharedHub(store.sharedHub) });
}

function saveHubHandler(req, res) {
  const store = readStore();
  const creatorId = accountIdFromName(req.body.accountId || req.body.creatorId || "");
  store.sharedHub = mergeSharedHub(store.sharedHub, req.body.hub || {}, creatorId || "shared", req.body.deleted || {});
  writeStore(store);
  res.json({ ok: true, hub: store.sharedHub, updatedAt: new Date().toISOString() });
}

app.post("/api/auth/login", loginHandler);
app.post("/auth/login", loginHandler);
app.post("/api/accounts/:accountId/save", saveAccountHandler);
app.post("/accounts/:accountId/save", saveAccountHandler);
app.get("/api/hub", loadHubHandler);
app.get("/hub", loadHubHandler);
app.post("/api/hub", saveHubHandler);
app.post("/hub", saveHubHandler);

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
  app.listen(PORT, () => {
    console.log(`NEXORA is running locally at http://localhost:${PORT}`);
  });
}

module.exports = app;
