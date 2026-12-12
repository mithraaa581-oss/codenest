// cloudSync: keeps your progress the same on every device you log in on.
//
// The site still saves everything in this browser first (fast, and works offline).
// When you are logged in, this file also:
//   1. PULLS your saved data from the server when you log in or open the app,
//      and MERGES it with what is in this browser (nothing you did offline is lost);
//   2. PUSHES every change to the server a moment after it happens.
//
// Logged out? It does nothing, and the site works exactly as before.
import { createLocalStore } from '../utils/localStore.js';
import { authStore } from '../utils/authStore.js';
import { api } from '../utils/api.js';
import { progressStore } from '../hooks/useProgress.js';
import { profileStore } from '../hooks/useProfile.js';
import { quizScoresStore } from '../hooks/useQuizScores.js';
import { activityStore } from '../hooks/useActivity.js';
import { watchedStore } from '../hooks/useWatched.js';
import { videoLanguageStore } from '../hooks/useVideoLanguage.js';
import { trackProgressStore } from '../hooks/useTrackProgress.js';
import { flashcardStore } from '../hooks/useFlashcards.js';
import { dailyStore } from '../hooks/useDaily.js';
import { chatStore } from '../hooks/useChat.js';

// ---------- How to combine "this browser" with "the server" for each kind of data ----------

const union = (a = [], b = []) => [...new Set([...a, ...b])];
const object = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

// For { key: number } data, keep the bigger number for every key.
function keepMax(a, b) {
  const out = { ...object(a) };
  for (const [k, v] of Object.entries(object(b))) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}

const merges = {
  progress: union, // finished lessons: done on either device = done
  flashcards: union,
  'quiz-scores': keepMax, // best score wins
  activity: keepMax, // per day: the larger count
  'track-progress': (a, b) => {
    const out = { ...object(a) };
    for (const [track, ids] of Object.entries(object(b))) out[track] = union(out[track], ids);
    return out;
  },
  watched: (a, b) => {
    const out = { ...object(a) };
    for (const [id, rec] of Object.entries(object(b))) {
      const mine = out[id];
      if (!mine) out[id] = rec;
      else {
        const newer = (rec.at ?? 0) > (mine.at ?? 0) ? rec : mine; // the latest position…
        out[id] = { ...newer, done: Boolean(mine.done || rec.done) }; // …but finished stays finished
      }
    }
    return out;
  },
  daily: (local, remote) => ({ ...object(local), ...object(remote) }), // the first answer of a day counts
  // A profile that has a name on the server is the "real" one; otherwise keep this browser's.
  profile: (local, remote) => (object(remote).name ? { ...object(local), ...remote } : local),
  'video-language': (local, remote) => remote ?? local,
};

// Server name → the store in this browser.
const STORES = {
  progress: progressStore,
  profile: profileStore,
  'quiz-scores': quizScoresStore,
  activity: activityStore,
  watched: watchedStore,
  'video-language': videoLanguageStore,
  'track-progress': trackProgressStore,
  flashcards: flashcardStore,
  daily: dailyStore,
};

// ---------- Sync status, shown on the profile page ----------
// 'off' (logged out) · 'syncing' · 'saved' · 'offline' · 'error'
export const syncStatusStore = createLocalStore('codenest:sync-status', 'off');
const setStatus = (s) => syncStatusStore.get() !== s && syncStatusStore.set(s);

// ---------- Pull and merge ----------

let pulling = false; // while true, changes come from the server: do not push them straight back
const dirty = new Set(); // keys changed here but not yet saved on the server
let timer = null;

export async function pullAndMerge() {
  if (!authStore.get()) return;
  setStatus('syncing');
  try {
    const { data: remote } = await api('/api/me/data');
    const changed = {};
    pulling = true;
    for (const [key, store] of Object.entries(STORES)) {
      const local = store.get();
      const merged = remote[key] === undefined ? local : merges[key](local, remote[key]);
      if (JSON.stringify(merged) !== JSON.stringify(local)) store.set(merged);
      if (JSON.stringify(merged) !== JSON.stringify(remote[key])) changed[key] = merged;
    }
    pulling = false;
    // Whatever the server did not have yet (e.g. progress made before logging in) is sent back.
    if (Object.keys(changed).length) await api('/api/me/data', { method: 'PUT', body: { data: changed } });
    setStatus('saved');
  } catch (err) {
    pulling = false;
    setStatus(err.status === 0 ? 'offline' : 'error');
  }
}

// ---------- Push changes ----------

export async function flush({ keepalive = false } = {}) {
  clearTimeout(timer);
  if (!authStore.get() || dirty.size === 0) return;
  const data = {};
  for (const key of dirty) data[key] = STORES[key].get();
  dirty.clear();
  setStatus('syncing');
  try {
    await api('/api/me/data', { method: 'PUT', body: { data }, keepalive });
    setStatus('saved');
  } catch (err) {
    Object.keys(data).forEach((key) => dirty.add(key)); // try again later
    setStatus(err.status === 0 ? 'offline' : 'error');
  }
}

function schedulePush(key) {
  if (pulling || !authStore.get()) return;
  dirty.add(key);
  clearTimeout(timer);
  timer = setTimeout(flush, 1500); // wait a moment so several quick changes go in one request
}

// ---------- Logging out on a shared computer ----------
// Wipes this browser's copy of the learner's data (it is safe on the server).
export function clearLocalData() {
  clearTimeout(timer);
  dirty.clear();
  pulling = true; // the resets below must not be pushed to the server
  [...Object.values(STORES), chatStore].forEach((store) => store.reset());
  pulling = false;
  setStatus('off');
}

// ---------- Start (called once from main.jsx) ----------

let started = false;
export function startCloudSync() {
  if (started) return;
  started = true;

  for (const [key, store] of Object.entries(STORES)) store.subscribe(() => schedulePush(key));

  // Logging in (here or in another tab) pulls; logging out stops syncing.
  let lastToken = authStore.get()?.token ?? null;
  authStore.subscribe(() => {
    const token = authStore.get()?.token ?? null;
    if (token === lastToken) return;
    lastToken = token;
    if (token) pullAndMerge();
    // Logged out, maybe from another device ("Log out all other devices", password changed):
    // remove this browser's copy too, so a lost or shared device shows nothing. It is safe in the account.
    else clearLocalData();
  });

  // Back online, or coming back to the tab: catch up with other devices.
  window.addEventListener('online', () => flush().then(pullAndMerge));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush({ keepalive: true });
    else if (authStore.get()) pullAndMerge();
  });

  // Opening the app while logged in: refresh the account details and fetch the latest data.
  if (authStore.get()) {
    api('/api/auth/me')
      .then(({ user }) => authStore.set((a) => (a ? { ...a, user } : a)))
      .catch(() => {}) // offline: stay logged in, sync later. 401: api() already logged us out.
      .finally(() => authStore.get() && pullAndMerge());
  } else {
    setStatus('off');
  }
}
