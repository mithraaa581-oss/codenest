# Deploying CodeNest on Zoho Catalyst (AppSail)

On Catalyst, CodeNest runs as **one app**: the Express server hosts both the website and the AI mentor.
There is one address for everything and no CORS setup.

```
Browser ──▶ Catalyst AppSail (website + /api/chat, holds the API key) ──▶ Claude API
```

You need: a Zoho account, an Anthropic API key (see Part 1 of [DEPLOYMENT.md](DEPLOYMENT.md)) and Node.js 22.

---

## 1. Install the Catalyst CLI and log in (once)

```bash
npm install -g zcatalyst-cli
catalyst login
```

A browser window opens. Sign in with your Zoho account.

## 2. Create a project

1. Open **https://console.catalyst.zoho.com** and click **Create New Project**. Name it `codenest`.

## 3. Build the deploy bundle

From the `codenest` folder:

```bash
npm install                # first time only
npm run build:catalyst
```

This creates the `catalyst-build/` folder with the website, the server and its `node_modules`.
Catalyst does not run `npm install` itself, so the dependencies must already be inside this folder.
Run this command again **every time you change the code**, before deploying.

## 4. Connect the folder to Catalyst (once)

From the `codenest` folder:

```bash
catalyst init
```

Answer the questions like this:

| Question | Answer |
|---|---|
| Project | `codenest` (the one from step 2) |
| Feature to set up | **AppSail** |
| Type | **Catalyst-Managed Runtime** (not Docker) |
| App name | `codenest` |
| Build path | the full path to `catalyst-build`, e.g. `C:\Users\you\codenest\catalyst-build` |
| Stack / runtime | **Node 22** |
| Startup command | `node src/index.js` |

This creates `catalyst.json` and `app-config.json`.

> **Do not put your API key in `app-config.json`.** That file can end up on GitHub. Add the key in the console (step 6).

## 5. Deploy

```bash
catalyst deploy --only appsail:codenest
```

At the end, the CLI prints your app's address, something like
`https://codenest-123456789.development.catalystappsail.com`.

## 6. Add the API key (once)

1. In the Catalyst console, open your project → **AppSail** → `codenest` → **Configurations → Environment variables**.
2. Add `ANTHROPIC_API_KEY` with your key (it starts with `sk-ant-`). Catalyst stores it encrypted.
3. Save. Redeploy (`catalyst deploy --only appsail:codenest`) or restart the app if the console asks you to.

## 7. Check it works

- Open `https://YOUR-APP-ADDRESS/api/health`. You should see `{"ok":true,"mock":false}`.
- Open `https://YOUR-APP-ADDRESS/`, click **Ask the Mentor** and send a message.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Chat says *"API key problem"* | `ANTHROPIC_API_KEY` is missing or wrong (step 6). |
| App fails to start: *Cannot find package 'express'* | `node_modules` is missing. Run `npm run build:catalyst` again, then deploy. |
| Page shows an old version | Run `npm run build:catalyst` **before** deploying. |
| The reply appears all at once instead of word by word | Catalyst's network is holding the stream back. The chat still works. |
| Want to test without spending money | Add the environment variable `MOCK_AI` = `1` for canned replies. Remove it to go live. |
| *"You have sent a lot of messages"* | The limit is 40 messages per visitor per hour. Change it with the `CHAT_LIMIT_PER_HOUR` variable. |

Optional settings (environment variables): `CHAT_LIMIT_PER_HOUR`, `CLAUDE_MODEL`, `MOCK_AI`.

**Accounts (log in, forgot password):** add `DATABASE_URL` (a PostgreSQL database such as Neon; AppSail's disk is
not permanent), `APP_URL` (your app's address) and `RESEND_API_KEY` + `MAIL_FROM` for reset emails.
See Part 2b of [DEPLOYMENT.md](DEPLOYMENT.md).
The **development** and **production** environments keep separate variables. When you move the app to production, add `ANTHROPIC_API_KEY` there as well.
