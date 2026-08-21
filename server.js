const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const accountsFile = path.join(dataDir, "accounts.json");

app.use(express.json({ limit: "1mb" }));
app.use(express.static(publicDir));

function ensureStore() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(accountsFile)) fs.writeFileSync(accountsFile, JSON.stringify({ accounts: {} }, null, 2));
}

function readStore() {
  ensureStore();
  try {
    return JSON.parse(fs.readFileSync(accountsFile, "utf8"));
  } catch {
    return { accounts: {} };
  }
}

function writeStore(store) {
  ensureStore();
  fs.writeFileSync(accountsFile, JSON.stringify(store, null, 2));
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

app.post("/api/auth/login", (req, res) => {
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
});

app.post("/api/accounts/:accountId/save", (req, res) => {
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
});

app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`NEXORA is running locally at http://localhost:${PORT}`);
});
