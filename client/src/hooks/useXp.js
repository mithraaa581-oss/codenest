// useXp: experience points (XP) and levels.
//
// XP is never stored. It is *calculated* from what you have already done (lessons,
// quizzes, flashcards…), so it can never get out of sync, and un-ticking a lesson
// takes its XP away again. Change the numbers in XP_RULES to rebalance the game.
import { allTopics } from '../data/roadmap.js';
import { quizzes } from '../data/quizzes.js';
import { trackQuizzes } from '../data/tracks.js';
import { progressStore } from './useProgress.js';
import { quizScoresStore } from './useQuizScores.js';
import { activityStore } from './useActivity.js';
import { trackProgressStore, trackStats } from './useTrackProgress.js';
import { dailyStore } from './useDaily.js';
import { flashcardStore, totalKnown } from './useFlashcards.js';

export const XP_RULES = {
  roadmapLesson: 50, // each finished roadmap lesson
  trackLesson: 40, // each finished language-track lesson
  quizPerfect: 50, // a quiz's best score, scaled: 100% → 50 XP, 60% → 30 XP
  dailyCorrect: 30, // a correct daily challenge
  dailyTried: 10, // a daily challenge answered wrongly: trying still counts
  cardKnown: 3, // each flashcard you know
  activeDay: 10, // each day you learned something
};

// Nest-themed levels: you start as an egg and grow into a phoenix.
// `min` is the XP needed. The level names are translated in i18n/strings.js (level.0, level.1…).
export const LEVELS = [
  { min: 0, emoji: '🥚' },
  { min: 100, emoji: '🐣' },
  { min: 250, emoji: '🐤' },
  { min: 500, emoji: '🐦' },
  { min: 850, emoji: '🕊️' },
  { min: 1300, emoji: '🦜' },
  { min: 1900, emoji: '🦉' },
  { min: 2700, emoji: '🦅' },
  { min: 3700, emoji: '🐉' },
  { min: 5000, emoji: '🔥' },
];

const allQuizIds = [...quizzes, ...trackQuizzes].map((q) => q.id);

// Pure function: give it the saved data, get the XP breakdown back. Easy to test.
export function computeXp({ progress, tracks, scores, daily, cards, activity }) {
  const roadmapDone = allTopics.filter((t) => progress.includes(t.id)).length;
  const trackDone = trackStats(tracks).reduce((n, s) => n + s.done, 0);
  const quizXp = allQuizIds.reduce((n, id) => n + Math.round(((scores[id] ?? 0) / 100) * XP_RULES.quizPerfect), 0);
  const answers = Object.values(daily);
  const dailyXp = answers.reduce((n, a) => n + (a.correct ? XP_RULES.dailyCorrect : XP_RULES.dailyTried), 0);
  const known = totalKnown(cards);
  const activeDays = Object.values(activity).filter((n) => n > 0).length;

  const parts = {
    lessons: roadmapDone * XP_RULES.roadmapLesson,
    tracks: trackDone * XP_RULES.trackLesson,
    quizzes: quizXp,
    daily: dailyXp,
    flashcards: known * XP_RULES.cardKnown,
    days: activeDays * XP_RULES.activeDay,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { total, parts };
}

// Which level a given XP total reaches, and how far it is to the next one.
export function levelFor(total) {
  let index = 0;
  while (index + 1 < LEVELS.length && total >= LEVELS[index + 1].min) index += 1;
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const percent = next ? Math.round(((total - current.min) / (next.min - current.min)) * 100) : 100;
  return { index, number: index + 1, emoji: current.emoji, next, toNext: next ? next.min - total : 0, percent };
}

export function useXp() {
  const xp = computeXp({
    progress: progressStore.use(),
    tracks: trackProgressStore.use(),
    scores: quizScoresStore.use(),
    daily: dailyStore.use(),
    cards: flashcardStore.use(),
    activity: activityStore.use(),
  });
  return { ...xp, level: levelFor(xp.total) };
}
