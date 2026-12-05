// useProgress: remembers which roadmap topics are finished.
//
// Several components need the same progress at once (the navbar ring, the roadmap,
// lesson pages, the profile…), so it lives in one shared store (see utils/localStore.js).
// Progress is saved in localStorage so it survives page refreshes (no login needed yet).
import { allTopics } from '../data/roadmap.js';
import { createLocalStore } from '../utils/localStore.js';
import { recordActivity } from './useActivity.js';

export const progressStore = createLocalStore('codenest:progress', []);

export function useProgress() {
  const done = progressStore.use();

  const isDone = (topicId) => done.includes(topicId);

  const toggle = (topicId) => {
    if (done.includes(topicId)) {
      progressStore.set(done.filter((id) => id !== topicId));
    } else {
      progressStore.set([...done, topicId]);
      recordActivity(); // counts towards today's streak on the profile page
    }
  };

  const reset = () => progressStore.reset();

  // Only count ids that still exist in the roadmap (in case topics were renamed).
  const doneCount = allTopics.filter((t) => done.includes(t.id)).length;
  // The first topic, in roadmap order, that is not finished yet.
  const nextTopic = allTopics.find((t) => !done.includes(t.id)) ?? null;

  return { completed: done, isDone, toggle, reset, doneCount, nextTopic };
}
