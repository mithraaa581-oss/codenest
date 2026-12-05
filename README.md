# CodeNest

Learn. Practise. Build. A beginner-friendly site for learning full-stack development.

## Run it

```bash
npm install          # installs everything (client and server)
npm run dev          # starts the website on http://localhost:5173
npm run dev:server   # in a second terminal: starts the AI mentor server on http://localhost:3001
```

The mentor needs an Anthropic API key in `server/.env` (copy `server/.env.example`).
To try it without a key or any cost, set `MOCK_AI=1` there instead.

> Opening `client/index.html` directly (double-click or VS Code "Live Server") shows a blank page.
> The app is written in React/JSX, which the browser can't run until Vite translates it, so always use `npm run dev`.

## Features

- **Roadmap**: 7 colour-coded stages and 29 lessons, with progress tracking and a "next up" suggestion
- **Lessons** (`/learn/:topic`): explanations, key points, highlighted code you can copy, tips and common mistakes
- **Practice**: 7 quizzes with explanations, keyboard shortcuts (1–4, Enter), saved best scores and an answer review
- **Projects**: 6 portfolio projects, with search and difficulty filters
- **Profile** (`/profile`): name, photo, goal, stats, streaks, an activity calendar, achievements and a weekly goal
- **AI Mentor**: a chat on every page, powered by Claude. It clears up coding doubts and offers a supportive boost when a learner feels stuck or demotivated.
- **Light and dark themes**

Progress, profile and chat history are saved in each visitor's browser (localStorage).

## Deployment

See **[DEPLOYMENT.md](DEPLOYMENT.md)** (GitHub Pages + Render) or **[CATALYST.md](CATALYST.md)** (Zoho Catalyst, everything in one app).

- Website → GitHub Pages: https://mithraaa581-oss.github.io/codenest/ (auto-deploys on every push to `main` via [.github/workflows/deploy.yml](.github/workflows/deploy.yml))
- Mentor server → Render, configured by [render.yaml](render.yaml)

## Folders

- `client/` — the React website (Vite)
- `server/` — the Express API for the AI mentor (keeps the Anthropic API key secret)
