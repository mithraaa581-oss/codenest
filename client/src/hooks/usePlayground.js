// usePlayground: the code you typed in the playground, so it is still there next visit.
import { createLocalStore } from '../utils/localStore.js';
import { playgroundExamples } from '../data/playgroundExamples.js';

const firstJs = playgroundExamples.find((e) => e.mode === 'js');
const firstWeb = playgroundExamples.find((e) => e.mode === 'web');

export const DEFAULT_PLAYGROUND = {
  mode: 'js', // 'js' = JavaScript with a console, 'web' = HTML + CSS + JS live preview
  js: firstJs.js,
  html: firstWeb.html,
  css: firstWeb.css,
  webJs: firstWeb.webJs,
  runs: 0, // how many times you pressed Run (for the "Tinkerer" achievement)
};

export const playgroundStore = createLocalStore('codenest:playground', DEFAULT_PLAYGROUND);

export function usePlayground() {
  const saved = { ...DEFAULT_PLAYGROUND, ...playgroundStore.use() };
  const update = (changes) => playgroundStore.set((p) => ({ ...DEFAULT_PLAYGROUND, ...p, ...changes }));
  return { playground: saved, update };
}
