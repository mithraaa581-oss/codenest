// Settings that differ between your computer and the live site.
//
// VITE_API_URL is the address of the CodeNest server (the AI mentor).
// - Locally it defaults to http://localhost:3001 (run `npm run dev` in server/).
// - For the live site, set it when building, e.g. VITE_API_URL=https://codenest-api.onrender.com
//   (the GitHub Actions workflow reads it from a repository variable).
// Anything starting with VITE_ ends up in the browser, so never put secrets here.

export const API_URL = (
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3001' : '')
).replace(/\/$/, '');

export const CHAT_ENABLED = API_URL !== '';
