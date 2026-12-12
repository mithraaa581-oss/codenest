// useDaily: your answers to the daily challenge, saved as { 'YYYY-MM-DD': { choice, correct } }.
// One answer per day: once you answer, the result is locked in until tomorrow's challenge.
import { createLocalStore } from '../utils/localStore.js';
import { dayKey, recordActivity } from './useActivity.js';

export const dailyStore = createLocalStore('codenest:daily', {});

export function answerDaily(choice, correct) {
  const today = dayKey();
  if (dailyStore.get()[today]) return; // already answered today
  dailyStore.set((log) => ({ ...log, [today]: { choice, correct } }));
  recordActivity();
}

export function useDaily() {
  const log = dailyStore.use();
  const today = log[dayKey()] ?? null;
  const solved = Object.values(log).filter((a) => a.correct).length;
  return { log, today, solved };
}
