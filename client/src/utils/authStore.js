// authStore: who is logged in on this device, saved as { token, user } (or null when logged out).
//
// Kept in localStorage, so the app stays logged in when you close and reopen it
// (the server ends the session after 30 days, or when you log out or change your password).
// It lives in its own tiny file because both the API helper and the sync code need it.
import { createLocalStore } from './localStore.js';

export const authStore = createLocalStore('codenest:auth', null);
