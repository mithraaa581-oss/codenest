// useActivity: a log of how many things you did each day, for streaks and the
// activity calendar on the profile page. Stored as { 'YYYY-MM-DD': count }.
import { createLocalStore } from '../utils/localStore.js';

export const activityStore = createLocalStore('codenest:activity', {});

// Local date as YYYY-MM-DD (toISOString would use UTC and can be off by a day).
export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function recordActivity() {
  const today = dayKey();
  activityStore.set((log) => ({ ...log, [today]: (log[today] ?? 0) + 1 }));
}

// How many days in a row (ending today, or yesterday if nothing yet today) had activity.
export function currentStreak(log) {
  const day = new Date();
  if (!log[dayKey(day)]) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (log[dayKey(day)]) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

// The longest run of consecutive active days ever.
export function bestStreak(log) {
  const days = Object.keys(log).filter((k) => log[k] > 0).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const key of days) {
    const date = new Date(`${key}T00:00:00`);
    const isNextDay = prev && (date - prev) / 86_400_000 === 1;
    run = isNextDay ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

export function useActivity() {
  return activityStore.use();
}
