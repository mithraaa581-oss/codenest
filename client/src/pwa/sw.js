// SERVICE WORKER: the small script that makes CodeNest work as an installable app, even offline.
//
// A service worker sits between the app and the internet. Every time the app asks for a file,
// the request passes through the `fetch` listener below, and we decide where the answer comes
// from: the network, or the copy we saved earlier in the browser's Cache Storage.
//
// This file is a TEMPLATE. During `npm run build`, the plugin in vite.config.js copies it to
// dist/sw.js and fills in the two placeholders:
//   BUILD_ID – a new number for every build, so each release gets a fresh cache
//   PRECACHE – the list of files that build produced (JavaScript, CSS, icons…)
// It is not used during `npm run dev`, so you always see your latest code while coding.

const BUILD_ID = '__BUILD_ID__';
const PRECACHE = __PRECACHE__;
const CACHE = `codenest-${BUILD_ID}`;

// The folder the app lives in: "/" locally, "/codenest/" on GitHub Pages.
const BASE = new URL('./', self.registration.scope).pathname;
const APP_SHELL = `${BASE}index.html`;

// 1. INSTALL: download every file of this version, so the app can open without internet.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((file) => BASE + file)))
      .then(() => self.skipWaiting()), // use the new version straight away
  );
});

// 2. ACTIVATE: delete the caches of older versions, so they don't fill up the phone.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('codenest-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()), // take control of pages that are already open
  );
});

// 3. FETCH: answer the app's requests.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle our own files. YouTube videos, the AI mentor server and anything else
  // from another website go straight to the network as normal.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Server answers (/api/...) change all the time (your saved progress, who is logged in),
  // so they must never come from the saved copies. This matters when the server and the
  // website share one address (the Zoho Catalyst setup).
  if (url.pathname.startsWith('/api/')) return;

  // Opening a page (e.g. /codenest/tutorials): try the network first so you get the newest
  // version; with no internet, fall back to the saved app. React then shows the right page.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(APP_SHELL)),
    );
    return;
  }

  // Everything else (scripts, styles, icons): use the saved copy if we have one, as it is
  // much faster. Built files have a fingerprint in their name (index-BD_dZoyW.js), so a
  // saved copy is never out of date. New files are saved the first time they are fetched.
  event.respondWith(
    caches.match(request).then(
      (saved) =>
        saved ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone(); // a response can only be read once, so save a copy
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
