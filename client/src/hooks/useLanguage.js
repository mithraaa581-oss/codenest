// useLanguage: which spoken language the site is shown in (English, Tamil, Hindi…).
//
// All the interface text lives in src/i18n/strings.js, one dictionary per language.
// Components never write text directly; they ask for it by key:
//
//   const { t } = useT();
//   t('nav.roadmap')                 // "Roadmap" / "கற்றல் பாதை" / "रोडमैप"
//   t('home.stats.lessons', { n: 5 }) // {n} in the text is replaced with 5
//
// If a language has no translation for a key yet, the English text is shown instead,
// so adding a new language can happen one page at a time.
import { STRINGS } from '../i18n/strings.js';
import { createLocalStore } from '../utils/localStore.js';

// To add a language: add it here AND add its dictionary in i18n/strings.js.
// `mentor` is how the AI mentor is told which language to reply in (see server/src/mentor.js).
export const UI_LANGUAGES = [
  { code: 'en', native: 'English', english: 'English' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil' },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi' },
];

const CODES = UI_LANGUAGES.map((l) => l.code);

// First visit: use the browser's language if we support it, otherwise English.
function browserLanguage() {
  const preferred = (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2).toLowerCase());
  return preferred.find((code) => CODES.includes(code)) ?? 'en';
}

export const uiLanguageStore = createLocalStore('codenest:ui-language', browserLanguage());

// The current language code, always one we support (old saved values fall back to English).
export function currentLanguage() {
  const code = uiLanguageStore.get();
  return CODES.includes(code) ? code : 'en';
}

// Looks up one piece of text. Works outside React too (e.g. in plain helper functions).
export function translate(lang, key, vars) {
  const text = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

export function useT() {
  const saved = uiLanguageStore.use();
  const lang = CODES.includes(saved) ? saved : 'en';
  const t = (key, vars) => translate(lang, key, vars);
  const setLang = (code) => uiLanguageStore.set(code);
  return { t, lang, setLang };
}
