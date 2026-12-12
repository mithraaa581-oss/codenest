# Deploying CodeNest

CodeNest has two parts, hosted in two places:

| Part | Folder | Hosted on | Why |
|---|---|---|---|
| Website | `client/` | **GitHub Pages** (free) | Static files only |
| Server: AI mentor + accounts | `server/` | **Render** (free plan) | Keeps the API key secret, checks passwords |
| Accounts database | — | **Neon** (free PostgreSQL) | Render's free disk is wiped on every deploy |
| Password-reset emails | — | **Resend** (free) | Sends the "Forgot password?" email |

```
Browser ──▶ GitHub Pages (website) ──chat / login / progress──▶ Render (server) ──▶ Claude API
                                                                     ├──▶ Neon (accounts, saved progress)
                                                                     └──▶ Resend (reset emails)
```

> **Never put the API key in the website** (`client/`) or commit it to Git. Anything in the website can be read by anyone.

---

## Part 1 — Get an AI key for the mentor (once)

The mentor can use **Google Gemini (free tier)** or **Claude (paid per reply)**. If both keys are set, Gemini is used.

### Option A — Gemini (free)

1. Go to **https://aistudio.google.com** and sign in with a Google account.
2. Click **Get API key → Create API key**. Copy it.
3. Locally: paste it into `server/.env` after `GEMINI_API_KEY=`. On Render: add it as `GEMINI_API_KEY` (Part 4).

The free tier has limits per minute and per day (check *Rate limits* in Google's docs). When the limit is reached,
learners see a friendly "try again later" message. The model can be changed with `GEMINI_MODEL`
(default `gemini-3.1-flash-lite`). On the free tier Google may use the conversations to improve its products,
so remind learners not to share private information in the chat.

### Option B — Claude (Anthropic API key)

1. Go to **https://platform.claude.com** and sign in or create an account.
2. Add some credit under **Billing**. A **monthly spend limit** there protects you from surprises.
3. Open **Settings → API keys → Create key**. Copy the key (it starts with `sk-ant-`). You will only see it once.

**Rough cost:** with Claude Opus 5.5, one mentor reply costs around **$0.01–0.02**. The server allows each visitor 40 messages per hour (change it with `CHAT_LIMIT_PER_HOUR`).

## Part 2 — Try the real AI locally

1. In the `server` folder, copy `.env.example` to a new file named `.env`.
2. Open `server/.env` and replace `sk-ant-your-key-here` with your key. (`.env` is in `.gitignore`, so it is never committed.)
3. In one terminal, from the `codenest` folder:
   ```bash
   npm install          # first time only
   npm run dev:server   # starts the mentor server on http://localhost:3001
   ```
4. In a second terminal:
   ```bash
   npm run dev          # starts the website on http://localhost:5173
   ```
5. Open http://localhost:5173, click **Ask the Mentor**, and send a message.

Want to test without spending anything? Put `MOCK_AI=1` in `server/.env` for canned replies.

## Part 2b — Accounts: database and emails

Learners can sign up with a **username**, email and password (or **Continue with Google**), log in with their
username or email, and stay logged in as long as they keep using the app (30 days without a visit logs them out).
They confirm their email, can reset a forgotten password by email, change their password, see every device
they are logged in on and log devices out. After 5 wrong passwords an account is locked for 15 minutes.
Their progress is saved to the account.

**Locally nothing needs setting up:** accounts go in a SQLite file (`server/data/codenest.db`, not committed),
and the reset email is printed in the server's terminal, so you can click its link.

For the live site you need two free services:

1. **Database (Neon).** Go to **https://neon.tech**, sign up, create a project named `codenest`, and copy the
   **connection string** (it starts with `postgresql://`). This is your `DATABASE_URL`. The server creates its tables by itself.
2. **Emails (Resend).** Go to **https://resend.com**, sign up, and create an **API key** (starts with `re_`).
   This is your `RESEND_API_KEY`. Until you add and verify your own domain in Resend, set
   `MAIL_FROM` to `CodeNest <onboarding@resend.dev>`. That test sender can only email **your own** Resend address,
   so learners only receive reset and confirmation emails once a domain is verified.
3. **Google sign-in (optional).** Go to **https://console.cloud.google.com**, create a project named `codenest`, then:
   - **APIs & Services → OAuth consent screen**: choose **External**, fill in the app name (CodeNest) and your email, and **publish** it.
   - **APIs & Services → Credentials → Create credentials → OAuth client ID**, type **Web application**.
   - Under **Authorized JavaScript origins** add `https://mithraaa581-oss.github.io` and `http://localhost:5173`.
     (No redirect URIs are needed.)
   - Copy the **Client ID** (ends with `.apps.googleusercontent.com`). This is your `GOOGLE_CLIENT_ID`. It is not a secret.
   The "Continue with Google" button appears as soon as the server has it. Locally, put it in `server/.env`.

## Part 3 — Put the code on GitHub

The repository already exists: https://github.com/mithraaa581-oss/codenest

1. Allow your GitHub login to upload the deploy workflow (once):
   ```bash
   gh auth refresh -h github.com -s workflow
   ```
   Paste the one-time code it shows into the browser page that opens, and approve.
2. Upload the code:
   ```bash
   git push -u origin main
   ```

## Part 4 — Deploy the mentor server on Render

1. Go to **https://render.com** and sign up with your GitHub account.
2. Click **New → Blueprint**, choose the **codenest** repository, and click **Connect**.
   Render reads `render.yaml` and sets everything up.
3. It asks for these values:
   - `GEMINI_API_KEY` (free) **or** `ANTHROPIC_API_KEY`: your key from Part 1 (leave the other one empty)
   - `ALLOWED_ORIGINS`: `https://mithraaa581-oss.github.io` (no slash at the end, no `/codenest`)
   - `DATABASE_URL`: your Neon connection string (Part 2b)
   - `APP_URL`: `https://mithraaa581-oss.github.io/codenest` (used in reset-password links)
   - `RESEND_API_KEY` and `MAIL_FROM`: from Part 2b
   - `GOOGLE_CLIENT_ID`: optional, from Part 2b
4. Click **Apply** and wait for the deploy to show **Live** (a few minutes).
5. Copy the service URL, for example `https://codenest-api.onrender.com`, and check it works:
   open `https://codenest-api.onrender.com/api/health` and you should see `{"ok":true,"mock":false,"db":"postgres"}`.
   (`"db":"sqlite"` means `DATABASE_URL` is missing, and accounts would vanish on the next deploy.)

## Part 5 — Deploy the website on GitHub Pages

1. On GitHub, open the repository → **Settings → Pages** → under *Build and deployment*, set **Source** to **GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables tab → New repository variable**:
   - Name: `VITE_API_URL`
   - Value: your Render URL from Part 4 (for example `https://codenest-api.onrender.com`, no slash at the end)
3. Open the **Actions** tab → **Deploy to GitHub Pages** → **Run workflow**.
   Wait for both jobs to turn green (about 1–2 minutes).
4. Visit **https://mithraaa581-oss.github.io/codenest/** and try the mentor.

From now on, every `git push` to `main` redeploys the website automatically, and Render redeploys the server.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Chat says *"The mentor is not connected yet"* | `VITE_API_URL` is missing. Add the variable (Part 5, step 2), then run the workflow again. |
| Chat says *"I could not reach the mentor server"* | Check the Render URL in a browser (`/api/health`). Make sure `ALLOWED_ORIGINS` is exactly `https://mithraaa581-oss.github.io`. |
| First reply takes up to a minute | Normal on Render's free plan: the server sleeps after 15 minutes without use and wakes on the next message. A paid plan keeps it awake. |
| *"API key problem"* | The `ANTHROPIC_API_KEY` on Render is wrong or missing. Fix it under the service's **Environment** tab. |
| `git push` refused: *without workflow scope* | Run `gh auth refresh -h github.com -s workflow` (Part 3). |
| Website shows a GitHub 404 page | Pages **Source** must be **GitHub Actions** (Part 5, step 1), and the workflow must have finished. |
| No "Log in" button on the live site | `VITE_API_URL` is missing (accounts need the server, like the chat). |
| Accounts disappear after a deploy | `DATABASE_URL` is not set, so the server used SQLite on Render's temporary disk. Add it (Part 2b). |
| Reset email never arrives | Check `RESEND_API_KEY`. With the `onboarding@resend.dev` sender, Resend only delivers to your own address: verify a domain. Also check spam. |
| No "Continue with Google" button | `GOOGLE_CLIENT_ID` is not set on the server. |
| Google says *"origin is not allowed"* | Add the site's address under **Authorized JavaScript origins** in Google Cloud (Part 2b). Changes can take a few minutes. |
| *"This account is locked"* | 5 wrong passwords in a row. Wait 15 minutes or use "Forgot password?". |
| Reset link opens the wrong site | Set `APP_URL` to the website's address, e.g. `https://mithraaa581-oss.github.io/codenest`. |
| Changed the server URL | Update the `VITE_API_URL` variable and run the workflow again. The address is baked in when the site is built. |
