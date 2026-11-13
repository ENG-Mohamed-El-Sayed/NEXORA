# NEXORA

NEXORA is an educational platform built with HTML, CSS, JavaScript, Node.js, and Express.

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Notes

- Before the first start, import `nexora_app.sql` into MySQL. It creates the `nexora_app` schema with the existing accounts and their data, including assistant chats, voice conversations, points, progress, and shared Student Hub data.
- Copy `.env.example` to `.env` and set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. The app reads and writes MySQL only.
- Password recovery uses a six-digit OTP sent by SMTP. To send through Gmail, add `SMTP_USER`, a Gmail App Password as `SMTP_PASSWORD`, `MAIL_FROM`, and `PASSWORD_RESET_SECRET` to `.env`. Never use a normal Gmail password.
- The Personal Assistant uses the Gemini API. Copy the key into `GEMINI_API_KEY` in the root `.env` file; the server loads it on startup. Never place the key in frontend code or commit it to Git.
- The Voice Assistant uses Gemini Live with a separate `GEMINI_VOICE_API_KEY` and configurable `GEMINI_VOICE_MODEL` (default `gemini-3.8-live`). The backend exchanges this key for a short-lived ephemeral token; the permanent key is never sent to the browser. Configure `GEMINI_API_KEY` and `GEMINI_VOICE_API_KEY` separately in Vercel Environment Variables.
- The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` in the server environment to use another model available to your Gemini API key.
- For local setup, open `.env`, put your key between the quotes in `GEMINI_API_KEY=""`, save the file, then run `npm start`. Restart the server after changing `.env`. For Vercel, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in the project's Environment Variables settings, then redeploy.
- Assistant messages are saved to the account after a successful response. PDF and image attachments are sent to Google Gemini for that request and are not saved by NEXORA.
- Greeting messages receive a brief NEXORA introduction, and the assistant view displays only the latest 40 messages in an open conversation to keep scrolling responsive; older messages remain saved.
- Assistant conversations can be deleted individually or cleared from the Personal Assistant conversation list.
- Up to 3 PDF, JPEG, PNG, or WebP files can be attached per message, with a combined maximum of 6 MB.
- Voice conversations are stored under the authenticated account in MySQL, preserving ownership across logout/login and deployments.
- The browser connects directly to Gemini Live over WSS after receiving an authenticated ephemeral token because Vercel serverless functions do not maintain persistent WebSocket connections. Microphone access requires HTTPS (or localhost).
