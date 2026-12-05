# CodeNest

Learn. Practise. Build. A beginner-friendly site for learning full-stack development.

## Run it

```bash
npm install     # installs everything (the client too)
npm run dev     # starts the site
```

Then open **http://localhost:5173**.

> Opening `client/index.html` directly (double-click or VS Code "Live Server") shows a blank page.
> The app is written in React/JSX, which the browser can't run until Vite translates it, so always use `npm run dev`.

## Features

- **Roadmap**: 7 colour-coded stages and 29 lessons, with progress tracking and a "next up" suggestion
- **Lessons** (`/learn/:topic`): explanations, key points, highlighted code you can copy, tips and common mistakes
- **Practice**: 7 quizzes with explanations, keyboard shortcuts (1–4, Enter), saved best scores and an answer review
- **Projects**: 6 portfolio projects, with search and difficulty filters
- **Profile** (`/profile`): name, avatar, goal, stats, streaks, an activity calendar, achievements and a weekly goal
- **Light and dark themes**

All progress is saved in the browser (localStorage) until the backend is built.

## Deployment

The site is hosted on **GitHub Pages**: https://mithraaa581-oss.github.io/codenest/

Every push to `main` deploys automatically through [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. installs dependencies and builds `client/` with `BASE_PATH=/codenest/` (the site lives in that folder)
2. copies `index.html` to `404.html`, so links like `/codenest/learn/git` load the app instead of a GitHub error
3. publishes `client/dist/` to Pages

Watch a deployment in the repository's **Actions** tab. To deploy without a code change, use **Run workflow** there.

> When the Express backend is added it will need its own host (for example Render or Railway),
> because GitHub Pages can only serve static files.

## Folders

- `client/` — the React website (Vite)
- `server/` — the backend (coming next)
