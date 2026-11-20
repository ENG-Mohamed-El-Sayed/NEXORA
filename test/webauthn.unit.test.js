const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const { encodeCBOR } = require("@levischuck/tiny-cbor");
const webauthn = require("../services/webauthn");

const RP_ID = "localhost";
const ORIGIN = "http://localhost:3000";
const CHALLENGE = "test-challenge-value";

function config(overrides = {}) {
  return {
    rpID: RP_ID,
    rpName: "NEXORA",
    origin: ORIGIN,
    challengeTTLMs: 300000,
    challengeSecret: "unit-test-secret",
    configured: true,
    ...overrides
  };
}

function b64url(value) {
  return Buffer.from(value).toString("base64url");
}

function clientData(type, { origin = ORIGIN, challenge = CHALLENGE } = {}) {
  return b64url(JSON.stringify({ type, challenge, origin, crossOrigin: false }));
}

function cosePublicKey(keyPair) {
  const jwk = keyPair.publicKey.export({ format: "jwk" });
  return Buffer.from(encodeCBOR(new Map([
    [1, 2],
    [3, -7],
    [-1, 1],
    [-2, new Uint8Array(Buffer.from(jwk.x, "base64url"))],
    [-3, new Uint8Array(Buffer.from(jwk.y, "base64url"))]
  ])));
}

function makeRegistration({ rpID = RP_ID, origin = ORIGIN, challenge = CHALLENGE, keyPair, credentialId }) {
  const rpIdHash = crypto.createHash("sha256").update(rpID).digest();
  const flags = Buffer.from([0x45]); // user present + user verified + attested credential
  const counter = Buffer.alloc(4);
  const aaguid = Buffer.alloc(16);
  const credIdLength = Buffer.alloc(2);
  credIdLength.writeUInt16BE(credentialId.length);
  const authData = Buffer.concat([
    rpIdHash,
    flags,
    counter,
    aaguid,
    credIdLength,
    credentialId,
    cosePublicKey(keyPair)
  ]);
  const attestationObject = Buffer.from(encodeCBOR(new Map([
    ["fmt", "none"],
    ["attStmt", new Map()],
    ["authData", new Uint8Array(authData)]
  ])));
  return {
    id: b64url(credentialId),
    rawId: b64url(credentialId),
    type: "public-key",
    response: {
      clientDataJSON: clientData("webauthn.create", { origin, challenge }),
      attestationObject: b64url(attestationObject)
    }
  };
}

function makeAssertion({ rpID = RP_ID, origin = ORIGIN, challenge = CHALLENGE, keyPair, credentialId, counter = 1, userHandle }) {
  const rpIdHash = crypto.createHash("sha256").update(rpID).digest();
  const flags = Buffer.from([0x05]); // user present + user verified
  const counterBuffer = Buffer.alloc(4);
  counterBuffer.writeUInt32BE(counter);
  const authData = Buffer.concat([rpIdHash, flags, counterBuffer]);
  const clientDataJSON = clientData("webauthn.get", { origin, challenge });
  const clientDataHash = crypto.createHash("sha256").update(Buffer.from(clientDataJSON, "base64url")).digest();
  const signature = crypto.sign("sha256", Buffer.concat([authData, clientDataHash]), {
    key: keyPair.privateKey,
    dsaEncoding: "der"
  });
  return {
    id: b64url(credentialId),
    rawId: b64url(credentialId),
    type: "public-key",
    response: {
      clientDataJSON,
      authenticatorData: b64url(authData),
      signature: b64url(signature),
      userHandle: userHandle ? b64url(userHandle) : undefined
    }
  };
}

test("configuration normalizes local origin and RP ID", () => {
  const parsed = webauthn.getWebAuthnConfig({
    rpID: "LOCALHOST",
    origin: "http://localhost:3000/some/path",
    rpName: "  NEXORA  ",
    challengeTTLMs: "300000",
    challengeSecret: "secret"
  });
  assert.equal(parsed.rpID, "localhost");
  assert.equal(parsed.origin, "http://localhost:3000");
  assert.equal(parsed.rpName, "NEXORA");
  assert.equal(parsed.challengeTTLMs, 300000);
  assert.equal(parsed.configured, true);
});

test("challenge hashes are stable and compare in constant time", () => {
  const cfg = config();
  const hash = webauthn.hashChallenge(CHALLENGE, cfg);
  assert.equal(hash, webauthn.hashChallenge(CHALLENGE, cfg));
  assert.notEqual(hash, webauthn.hashChallenge(`${CHALLENGE}x`, cfg));
  assert.equal(webauthn.challengeHashMatches(hash, cfg)(CHALLENGE), true);
  assert.equal(webauthn.challengeHashMatches(hash, cfg)(`${CHALLENGE}x`), false);
  assert.equal(webauthn.challengeHashMatches("", cfg)(CHALLENGE), false);
});

test("challenge extraction reads clientDataJSON only", () => {
  const response = {
    response: {
      clientDataJSON: b64url(JSON.stringify({ type: "webauthn.get", challenge: CHALLENGE, origin: ORIGIN }))
    }
  };
  assert.equal(webauthn.challengeFromClientData(response), CHALLENGE);
  assert.equal(webauthn.challengeFromClientData({ response: { clientDataJSON: "not-json" } }), "");
  assert.equal(webauthn.challengeFromClientData({}), "");
});

test("user handles are deterministic per account and differ between accounts", () => {
  const cfg = config();
  const first = webauthn.deriveUserHandle("student-1234", cfg);
  assert.equal(first, webauthn.deriveUserHandle("student-1234", cfg));
  assert.notEqual(first, webauthn.deriveUserHandle("student-5678", cfg));
  assert.equal(Buffer.from(first, "base64url").length, 32);
});

test("counter replay detection rejects non-increasing counters", () => {
  assert.equal(webauthn.counterLooksReplayed(0, 0), false);
  assert.equal(webauthn.counterLooksReplayed(0, 1), false);
  assert.equal(webauthn.counterLooksReplayed(5, 5), true);
  assert.equal(webauthn.counterLooksReplayed(5, 4), true);
  assert.equal(webauthn.counterLooksReplayed(5, 6), false);
});

test("registration verifier accepts matching origin and RP ID", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const credentialId = crypto.randomBytes(16);
  const response = makeRegistration({ keyPair, credentialId });
  const verification = await webauthn.verifyRegistration({
    response,
    expectedChallenge: CHALLENGE,
    config: config()
  });
  assert.equal(verification.verified, true);
  assert.equal(verification.registrationInfo.credential.id, b64url(credentialId));
});

test("registration verifier rejects the wrong origin", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const response = makeRegistration({ keyPair, credentialId: crypto.randomBytes(16) });
  await assert.rejects(
    webauthn.verifyRegistration({
      response,
      expectedChallenge: CHALLENGE,
      config: config({ origin: "http://127.0.0.1:3000" })
    }),
    /origin/i
  );
});

test("registration verifier rejects the wrong RP ID", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const response = makeRegistration({ keyPair, credentialId: crypto.randomBytes(16) });
  await assert.rejects(
    webauthn.verifyRegistration({
      response,
      expectedChallenge: CHALLENGE,
      config: config({ rpID: "example.com" })
    }),
    /RP ID|rpId hash|Unexpected RP/i
  );
});

test("authentication verifier accepts a valid assertion", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const credentialId = crypto.randomBytes(16);
  const response = makeAssertion({ keyPair, credentialId, userHandle: Buffer.from("user-handle") });
  const verification = await webauthn.verifyAuthentication({
    response,
    expectedChallenge: CHALLENGE,
    credential: {
      id: b64url(credentialId),
      publicKey: cosePublicKey(keyPair),
      counter: 0,
      transports: []
    },
    config: config()
  });
  assert.equal(verification.verified, true);
  assert.equal(verification.authenticationInfo.newCounter, 1);
});

test("authentication verifier rejects the wrong origin", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const credentialId = crypto.randomBytes(16);
  const response = makeAssertion({ keyPair, credentialId });
  await assert.rejects(
    webauthn.verifyAuthentication({
      response,
      expectedChallenge: CHALLENGE,
      credential: { id: b64url(credentialId), publicKey: cosePublicKey(keyPair), counter: 0, transports: [] },
      config: config({ origin: "http://127.0.0.1:3000" })
    }),
    /origin/i
  );
});

test("authentication verifier rejects the wrong RP ID", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const credentialId = crypto.randomBytes(16);
  const response = makeAssertion({ keyPair, credentialId });
  await assert.rejects(
    webauthn.verifyAuthentication({
      response,
      expectedChallenge: CHALLENGE,
      credential: { id: b64url(credentialId), publicKey: cosePublicKey(keyPair), counter: 0, transports: [] },
      config: config({ rpID: "example.com" })
    }),
    /RP ID|rpId hash|Unexpected RP/i
  );
});

test("authentication verifier rejects a signature from another key", async () => {
  const keyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const wrongKeyPair = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const credentialId = crypto.randomBytes(16);
  const response = makeAssertion({ keyPair: wrongKeyPair, credentialId });
  const verification = await webauthn.verifyAuthentication({
    response,
    expectedChallenge: CHALLENGE,
    credential: { id: b64url(credentialId), publicKey: cosePublicKey(keyPair), counter: 0, transports: [] },
    config: config()
  });
  assert.equal(verification.verified, false);
});
