// ACHIEVEMENTS
// Each one has a test function that receives your stats and returns true when unlocked.
// Adding a new badge is just adding an object here.
import { roadmap, totalTopics } from './roadmap.js';
import { quizzes } from './quizzes.js';

export const achievements = [
  { id: 'hello', icon: 'UserRound', color: '#0369a1', title: 'Hello, world', text: 'Add your name to your profile.', test: (s) => s.hasName },
  { id: 'first-lesson', icon: 'Footprints', color: '#c2410c', title: 'First steps', text: 'Complete your first lesson.', test: (s) => s.lessons >= 1 },
  { id: 'five-lessons', icon: 'BookOpen', color: '#a16207', title: 'Bookworm', text: 'Complete 5 lessons.', test: (s) => s.lessons >= 5 },
  { id: 'stage', icon: 'Flag', color: '#0f766e', title: 'Stage cleared', text: 'Finish every lesson in a stage.', test: (s) => s.stagesDone >= 1 },
  { id: 'halfway', icon: 'Mountain', color: '#15803d', title: 'Halfway there', text: `Complete ${Math.ceil(totalTopics / 2)} lessons.`, test: (s) => s.lessons >= totalTopics / 2 },
  { id: 'graduate', icon: 'GraduationCap', color: '#7c3aed', title: 'Full-stack graduate', text: `Complete all ${roadmap.length} stages.`, test: (s) => s.stagesDone === roadmap.length },
  { id: 'first-quiz', icon: 'Dumbbell', color: '#be185d', title: 'Quiz taker', text: 'Finish any quiz.', test: (s) => s.quizzesTaken >= 1 },
  { id: 'perfect', icon: 'Star', color: '#ca8a04', title: 'Perfectionist', text: 'Score 100% on a quiz.', test: (s) => s.perfectQuizzes >= 1 },
  { id: 'all-quizzes', icon: 'Trophy', color: '#db2777', title: 'Quiz master', text: `Finish all ${quizzes.length} quizzes.`, test: (s) => s.quizzesTaken === quizzes.length },
  { id: 'streak-3', icon: 'Flame', color: '#ea580c', title: 'On fire', text: 'Learn 3 days in a row.', test: (s) => s.bestStreak >= 3 },
  { id: 'streak-7', icon: 'Zap', color: '#4f46e5', title: 'Unstoppable', text: 'Learn 7 days in a row.', test: (s) => s.bestStreak >= 7 },
];
