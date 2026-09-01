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

function emptyStore() {
  return { accounts: {} };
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
    return JSON.parse(fs.readFileSync(file, "utf8"));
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
    return res.json({ accountId, displayName: existing.displayName, data: existing.data });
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
    hub: req.body.hub || account.data.hub,
    inc: req.body.inc ?? account.data.inc
  };
  account.updatedAt = new Date().toISOString();
  writeStore(store);
  res.json({ ok: true, updatedAt: account.updatedAt });
}

app.post("/api/auth/login", loginHandler);
app.post("/auth/login", loginHandler);
app.post("/api/accounts/:accountId/save", saveAccountHandler);
app.post("/accounts/:accountId/save", saveAccountHandler);

app.use("/api", (req, res) => {
  res.status(404).json({ message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (!req.path.startsWith("/api")) return next(error);
  console.error(error);
  res.status(500).json({ message: "Server error while processing the account request.", detail: error.message });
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
