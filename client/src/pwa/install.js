// Turns the website into an installable app (a "PWA", Progressive Web App).
//
// Two jobs:
//   1. registerServiceWorker() – starts src/pwa/sw.js, which saves the app for offline use.
//   2. useInstallPrompt()      – lets our own "Install app" button open the browser's
//                                install dialog (Chrome, Edge and Android support this).
//
// On iPhone there is no install dialog: you use Share → "Add to Home Screen" instead.
import { useSyncExternalStore } from 'react';

export function registerServiceWorker() {
  // Only in the built site: in `npm run dev` a service worker would keep serving old files.
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .catch((err) => console.warn('Could not start the offline service worker:', err));
  });
}

// ── Install button ──────────────────────────────────────────────
// When the site can be installed, the browser fires `beforeinstallprompt` once, often before
// React has even started. So we listen here, as soon as this file loads, and keep the event.
let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // stop the browser's own mini-bar; our button shows instead
    deferredPrompt = event;
    notify();
  });
  // Once installed, the button is no longer needed.
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// Returns `install`, a function that opens the install dialog, or null when installing
// is not possible right now (already installed, unsupported browser, or running in the app).
export function useInstallPrompt() {
  const prompt = useSyncExternalStore(subscribe, () => deferredPrompt, () => null);
  if (!prompt) return null;
  return async () => {
    prompt.prompt();
    await prompt.userChoice; // wait until they press Install or Cancel
    deferredPrompt = null; // each event can only be used once
    notify();
  };
}
