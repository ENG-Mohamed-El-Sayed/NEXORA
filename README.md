# NEXORA

NEXORA is an educational platform built with HTML, CSS, JavaScript, Node.js, and Express.

## Run

```bash
npm install
npm run migrate
npm start
```

Open `http://localhost:3000`.

`npm run migrate` applies the idempotent database migrations, including account
sessions, encrypted face profiles, password-reset tokens, and the email column/index.
The server also runs the same migrations at startup.

## Camera face sign-in

- In the profile, enter the current password and choose **Add another face
  scan**. A visible camera window with a face guide opens, seven frames are
  checked, and a compact 240-bit scan template is created. No camera image is
  stored.
- Each scan is normalized before it is hashed: grayscale, contrast stretch,
  histogram equalization, then a center/surround response. Smooth shading,
  camera exposure, and light direction are removed, so the same face produces
  the same bits in bright or dim light. Very flat/dark frames are rejected with
  an on-screen hint instead of being saved as a bad scan.
- Enrolling again **adds** a scan to the account instead of replacing it (up to
  four). This is the easiest way to cover different lighting/angles: enroll once
  near a window, once in normal room light, etc. The encrypted templates live in
  `account_face_profiles` and are tied to `account_id`. On the sign-in page use
  **Face ID**: NEXORA compares the scan with every saved template and signs in to
  the closest matching account without asking for an account name.
- Set a long, stable `FACE_BIOMETRIC_SECRET` in `.env`/Vercel before enrolling
  any faces. It encrypts templates at rest; changing it makes existing profiles
  unreadable and they must be enrolled again.
- `FACE_MATCH_THRESHOLD` is optional (default `0.38`, valid range `0.25–0.45`).
  Raise it slightly only if the same enrolled face is being rejected because of
  an unusual camera.
- Faces enrolled with the older algorithm are not lost: every new enrollment
  stores both the normalized descriptor and the legacy descriptor, and sign-in
  checks both. Up to four scans are kept per account.
- Camera scan works on `http://localhost:3000` during development; in deployment
  it requires HTTPS. All browsers use the same visible guide-based crop, so
  behavior does not depend on the experimental FaceDetector API. Password
  sign-in remains available as a recovery method.

## Tests

```bash
npm test
```

The test suite exercises security-sensitive server behavior, including
WebAuthn origin/RP ID validation, challenge replay rejection, credential
management, session revocation, and Student Hub ownership enforcement.

## Notes

- Before the first start, import `nexora_app.sql` into MySQL. It creates the `nexora_app` schema with the existing accounts and their data, including assistant chats, voice conversations, points, progress, and shared Student Hub data.
- Copy `.env.example` to `.env` and set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. The app reads and writes MySQL only.
- Password recovery uses a six-digit OTP sent by SMTP. To send through Gmail, add `SMTP_USER`, a Gmail App Password as `SMTP_PASSWORD`, `MAIL_FROM`, and `PASSWORD_RESET_SECRET` to `.env`. Never use a normal Gmail password.
- The Personal Assistant uses the Gemini API. Copy the key into `GEMINI_API_KEY` in the root `.env` file; the server loads it on startup. Never place the key in frontend code or commit it to Git.
- The Exam system uses a separate `GEMINI_API_KEY_QUIZ` in `.env`/Vercel. It never falls back to the Personal Assistant key, so exam usage can be controlled independently. Restart the server after changing it.
- The Voice Assistant uses Gemini Live with a separate `GEMINI_VOICE_API_KEY` and configurable `GEMINI_VOICE_MODEL` (default `gemini-3.8-live`). The backend exchanges this key for a short-lived ephemeral token; the permanent key is never sent to the browser. Configure `GEMINI_API_KEY` and `GEMINI_VOICE_API_KEY` separately in Vercel Environment Variables.
- The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` in the server environment to use another model available to your Gemini API key.
- For local setup, open `.env`, put your key between the quotes in `GEMINI_API_KEY=""`, save the file, then run `npm start`. Restart the server after changing `.env`. For Vercel, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in the project's Environment Variables settings, then redeploy.
- Assistant messages are saved to the account after a successful response. PDF and image attachments are sent to Google Gemini for that request and are not saved by NEXORA.
- Greeting messages receive a brief NEXORA introduction, and the assistant view displays only the latest 40 messages in an open conversation to keep scrolling responsive; older messages remain saved.
- Assistant conversations can be deleted individually or cleared from the Personal Assistant conversation list.
- Up to 3 PDF, JPEG, PNG, or WebP files can be attached per message, with a combined maximum of 20 MB. Exam mode uses one file of up to 20 MB.
- Voice conversations are stored under the authenticated account in MySQL, preserving ownership across logout/login and deployments.
- The browser connects directly to Gemini Live over WSS after receiving an authenticated ephemeral token because Vercel serverless functions do not maintain persistent WebSocket connections. Microphone access requires HTTPS (or localhost).
- Read-aloud uses the Munsit Arabic TTS API. Put `MUNSIT_API_KEY` in the root `.env` (and in Vercel Environment Variables); the key is never sent to the browser. On sign-in NEXORA immediately speaks a short welcome plus a motivational line, and selecting any page text reads it aloud automatically (no ear button needed) through the authenticated `/api/tts` proxy. Munsit currently has no Egyptian-dialect voice, so the default is the closest natural female voice, `ar-hijazi-female-1` (urban Hijazi); change `MUNSIT_VOICE_ID` if that changes. Optional settings: `MUNSIT_BASE_URL` (use the UAE endpoint for UAE keys), `MUNSIT_MODEL_ID` (default `faseeh-v1-preview`), `MUNSIT_VOICE_ID`, `MUNSIT_SAMPLE_RATE` (default `24000`), and `MUNSIT_STABILITY` (default `0.4`, lower is more expressive). The first generation is streamed as raw PCM so audio starts in ~0.4s; finished audio is cached per text on the server and in the browser, so later sign-ins play instantly even after a reload. Munsit generation calls are serialized to respect the plan's one-concurrent-request limit (no more silent 429 failures). Optional `MUNSIT_SPEED` (default `0.95`) makes the female voice softer. Requests are limited to 12 generated (non-cached) per minute per account/IP and text is capped at 800 characters.
