// useWatched: remembers which tutorial videos you have started and finished.
//
// For every video you play we save a small record, keyed by its YouTube id:
//   { t: 312, d: 1200, done: false, at: 1765400000000 }
//     t    – how far you got, in seconds (so the video can carry on from there)
//     d    – how long the video is, in seconds (to draw the progress bar)
//     done – true once you finished it (or pressed "Mark as watched")
//     at   – when you last watched it (to sort "Continue watching", newest first)
//
// Like the roadmap progress, it lives in localStorage, so no account is needed.
import { createLocalStore } from '../utils/localStore.js';
import { recordActivity } from './useActivity.js';

export const watchedStore = createLocalStore('codenest:watched', {});

// Watching 90% counts as finished: many videos end with a minute of "thanks, subscribe!".
const DONE_AT = 0.9;

// Save how far the learner got. Called by VideoPlayer while a video plays.
export function savePosition(videoId, seconds, duration) {
  if (!(duration > 0)) return;
  watchedStore.set((all) => {
    const old = all[videoId] ?? {};
    const finished = old.done || seconds / duration >= DONE_AT;
    if (finished && !old.done) recordActivity(); // finishing a video counts towards your streak
    return { ...all, [videoId]: { t: seconds, d: duration, done: finished, at: Date.now() } };
  });
}

// Mark a video as watched (or not watched) by hand.
export function setWatched(videoId, done) {
  watchedStore.set((all) => {
    const old = all[videoId] ?? { t: 0, d: 0 };
    if (done && !old.done) recordActivity();
    // Un-marking starts the video from the beginning again.
    return { ...all, [videoId]: { ...old, t: done ? old.t : 0, done, at: Date.now() } };
  });
}

// Remember that a video was started, even before YouTube reports any time.
export function markStarted(videoId) {
  watchedStore.set((all) => ({ ...all, [videoId]: { t: 0, d: 0, done: false, ...all[videoId], at: Date.now() } }));
}

// How much of a video was watched, from 0 to 1.
export function fractionWatched(record) {
  if (!record) return 0;
  if (record.done) return 1;
  return record.d > 0 ? Math.min(record.t / record.d, 1) : 0;
}

export function useWatched() {
  const all = watchedStore.use();
  return {
    all,
    get: (videoId) => all[videoId] ?? null,
    isDone: (videoId) => Boolean(all[videoId]?.done),
  };
}
