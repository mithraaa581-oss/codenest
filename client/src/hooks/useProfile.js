// useProfile: the learner's personal details, shown on the profile page and in the navbar.
// Saved in the browser for now; once the backend exists this can move to a user account.
import { createLocalStore } from '../utils/localStore.js';
import { dayKey } from './useActivity.js';

export const AVATAR_COLORS = ['#4f46e5', '#7c3aed', '#db2777', '#c2410c', '#a16207', '#15803d', '#0f766e', '#0369a1'];

export const GOALS = [
  'Get my first developer job',
  'Build my own app or startup',
  'Freelance and work with clients',
  'Level up in my current job',
  'Learn for fun',
];

export const DEFAULT_PROFILE = {
  name: '',
  headline: 'Aspiring full-stack developer',
  bio: '',
  goal: GOALS[0],
  weeklyGoal: 5, // days per week the learner wants to study
  color: AVATAR_COLORS[0],
  photo: null, // profile picture as a small JPEG data URL (see utils/image.js)
  joined: null, // set the first time the profile is opened
};

export const profileStore = createLocalStore('codenest:profile', DEFAULT_PROFILE);

export function useProfile() {
  // Spread over the defaults so profiles saved before a new field existed still work.
  const profile = { ...DEFAULT_PROFILE, ...profileStore.use() };
  const update = (changes) => profileStore.set((p) => ({ ...DEFAULT_PROFILE, ...p, ...changes }));
  const ensureJoined = () => {
    if (!profileStore.get().joined) update({ joined: dayKey() });
  };
  return { profile, update, ensureJoined };
}

// "Ada Lovelace" → "AL"; empty name → "?"
export function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
