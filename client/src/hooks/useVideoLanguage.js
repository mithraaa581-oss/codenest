// useVideoLanguage: which language you like to WATCH tutorials in (English, Tamil, Hindi…).
//
// Pick Tamil once on any lesson and every lesson (and the Tutorials page) shows Tamil
// videos first from then on. It is saved in localStorage, so it is remembered next visit.
import { VIDEO_LANGUAGES } from '../data/tutorials.js';
import { createLocalStore } from '../utils/localStore.js';

const CODES = VIDEO_LANGUAGES.map((l) => l.code);

// First visit: if the browser is set to Tamil or Hindi, start there; otherwise English.
function browserLanguage() {
  const preferred = (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2).toLowerCase());
  return preferred.find((code) => CODES.includes(code)) ?? 'en';
}

export const videoLanguageStore = createLocalStore('codenest:video-language', browserLanguage());

export function useVideoLanguage() {
  const saved = videoLanguageStore.use();
  const lang = CODES.includes(saved) ? saved : 'en'; // ignore old or unknown saved values
  const setLang = (code) => videoLanguageStore.set(code);
  return { lang, setLang };
}
