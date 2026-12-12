// useTrackProgress: which language-track lessons are finished.
// Saved as { python: ['py-print', 'py-loops'], java: [...] }.
import { tracks } from '../data/tracks.js';
import { createLocalStore } from '../utils/localStore.js';
import { recordActivity } from './useActivity.js';

export const trackProgressStore = createLocalStore('codenest:track-progress', {});

export function toggleTrackLesson(trackId, lessonId) {
  const done = trackProgressStore.get()[trackId] ?? [];
  const finished = !done.includes(lessonId);
  trackProgressStore.set((all) => ({
    ...all,
    [trackId]: finished ? [...done, lessonId] : done.filter((id) => id !== lessonId),
  }));
  if (finished) recordActivity();
}

// How many lessons are done in each track, counting only lessons that still exist.
export function trackStats(progress) {
  return tracks.map((track) => {
    const done = track.lessons.filter((l) => progress[track.id]?.includes(l.id)).length;
    return { track, done, total: track.lessons.length, percent: Math.round((done / track.lessons.length) * 100) };
  });
}

export function useTrackProgress() {
  return trackProgressStore.use();
}
