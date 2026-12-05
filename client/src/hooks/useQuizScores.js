// useQuizScores: your best score (0–100) for each quiz, e.g. { html: 100, css: 67 }.
import { createLocalStore } from '../utils/localStore.js';
import { recordActivity } from './useActivity.js';

export const quizScoresStore = createLocalStore('codenest:quiz-scores', {});

// Keep only the best result for each quiz.
export function saveQuizScore(quizId, percent) {
  quizScoresStore.set((prev) => ({ ...prev, [quizId]: Math.max(prev[quizId] ?? 0, percent) }));
  recordActivity();
}

export function useQuizScores() {
  return quizScoresStore.use();
}
