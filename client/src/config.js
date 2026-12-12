// Settings that differ between your computer and the live site.
//
// VITE_API_URL is the address of the CodeNest server (the AI mentor).
// - Locally it defaults to http://localhost:3001 (run `npm run dev` in server/).
// - For the live site, set it when building, e.g. VITE_API_URL=https://codenest-api.onrender.com
//   (the GitHub Actions workflow reads it from a repository variable).
// - Set it to "/" when the server also hosts the website (the Zoho Catalyst setup):
//   the chat then calls /api/chat on the same address as the page.
// Anything starting with VITE_ ends up in the browser, so never put secrets here.

const raw = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3001' : '');

const SAME_ORIGIN = raw === '/';

export const API_URL = raw.replace(/\/$/, ''); // "/" becomes "", so requests go to "/api/chat"

export const CHAT_ENABLED = SAME_ORIGIN || API_URL !== '';

// Accounts (log in, sync progress) also need the server, so they are on whenever it is.
export const API_ENABLED = CHAT_ENABLED;
