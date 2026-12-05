# Deploying CodeNest

CodeNest has two parts, hosted in two places:

| Part | Folder | Hosted on | Why |
|---|---|---|---|
| Website | `client/` | **GitHub Pages** (free) | Static files only |
| AI mentor server | `server/` | **Render** (free plan) | Keeps the Anthropic API key secret |

```
Browser ──▶ GitHub Pages (website) ──chat──▶ Render (server + API key) ──▶ Claude API
```

> **Never put the API key in the website** (`client/`) or commit it to Git. Anything in the website can be read by anyone.

---

## Part 1 — Get an Anthropic API key (once)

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
3. It asks for two values:
   - `ANTHROPIC_API_KEY`: your key from Part 1
   - `ALLOWED_ORIGINS`: `https://mithraaa581-oss.github.io` (no slash at the end, no `/codenest`)
4. Click **Apply** and wait for the deploy to show **Live** (a few minutes).
5. Copy the service URL, for example `https://codenest-api.onrender.com`, and check it works:
   open `https://codenest-api.onrender.com/api/health` and you should see `{"ok":true,"mock":false}`.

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
| Changed the server URL | Update the `VITE_API_URL` variable and run the workflow again. The address is baked in when the site is built. |
