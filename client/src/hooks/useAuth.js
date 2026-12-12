// useAuth: the logged-in learner, plus everything you can do with an account.
//
//   const { user, loggedIn } = useAuth();
//   await logIn('priya_codes', 'secret123');   // username or email
//
// Each action throws an Error with a friendly message if it fails; forms show err.message.
import { API_ENABLED } from '../config.js';
import { api } from '../utils/api.js';
import { authStore } from '../utils/authStore.js';
import { clearLocalData, flush } from '../sync/cloudSync.js';
import { profileStore, DEFAULT_PROFILE } from './useProfile.js';
import { dayKey } from './useActivity.js';

export function useAuth() {
  const auth = authStore.use();
  return { enabled: API_ENABLED, loggedIn: Boolean(auth), user: auth?.user ?? null };
}

// Saving the token is what "logs in" this device; cloudSync notices and fetches the learner's data.
const remember = ({ token, user }) => authStore.set({ token, user });

export async function signUp({ name, username, email, password }) {
  const result = await api('/api/auth/register', { method: 'POST', body: { name, username, email, password } });
  // A brand-new account starts with the name they just typed, if the profile has none yet.
  const profile = { ...DEFAULT_PROFILE, ...profileStore.get() };
  if (!profile.name) profileStore.set({ ...profile, name: result.user.name, joined: profile.joined ?? dayKey() });
  remember(result);
  return result.user;
}

// "Continue with Google": `credential` is the ID token Google's button gave us.
export async function googleSignIn(credential) {
  const result = await api('/api/auth/google', { method: 'POST', body: { credential } });
  if (result.isNew) {
    const profile = { ...DEFAULT_PROFILE, ...profileStore.get() };
    if (!profile.name) profileStore.set({ ...profile, name: result.user.name, joined: profile.joined ?? dayKey() });
  }
  remember(result);
  return result;
}

export async function logIn(login, password) {
  const result = await api('/api/auth/login', { method: 'POST', body: { login, password } });
  remember(result);
  return result.user;
}

// Logging out also removes your data from THIS browser (it stays safe in your account),
// so the next person using this computer starts fresh.
export async function logOut() {
  await flush(); // save the last changes first
  await api('/api/auth/logout', { method: 'POST' }).catch(() => {}); // logged out locally even if offline
  authStore.set(null);
  clearLocalData();
}

export async function forgotPassword(login) {
  const { message } = await api('/api/auth/forgot-password', { method: 'POST', body: { login } });
  return message;
}

export async function resetPassword(token, password) {
  // Changing the password logs out every device, including this one: start clean, then log in fresh.
  const result = await api('/api/auth/reset-password', { method: 'POST', body: { token, password } });
  const current = authStore.get();
  if (current && current.user?.id !== result.user.id) clearLocalData(); // someone else was logged in here
  remember(result);
  return result.user;
}

// Password accounts confirm with their password; Google-only accounts type their username.
export async function deleteAccount({ password, confirm }) {
  await api('/api/auth/me', { method: 'DELETE', body: { password, confirm } });
  authStore.set(null);
  clearLocalData();
}

// ---------- Account settings ----------

// Updates the saved user details (e.g. after confirming the email on another device).
export async function refreshUser() {
  const { user } = await api('/api/auth/me');
  authStore.set((a) => (a ? { ...a, user } : a));
  return user;
}

export async function changePassword(currentPassword, newPassword) {
  const { user } = await api('/api/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } });
  authStore.set((a) => (a ? { ...a, user } : a));
}

export const listSessions = async () => (await api('/api/auth/sessions')).sessions;
export const logOutDevice = (id) => api(`/api/auth/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const logOutOtherDevices = () => api('/api/auth/logout-others', { method: 'POST' });

export async function sendVerificationEmail() {
  return (await api('/api/auth/verify-email/send', { method: 'POST' })).message;
}

export async function confirmEmail(token) {
  await api('/api/auth/verify-email', { method: 'POST', body: { token } });
  if (authStore.get()) await refreshUser().catch(() => {});
}

// Is this username free? Used while typing on the sign-up form.
export async function checkUsername(username) {
  return api(`/api/auth/username-available?username=${encodeURIComponent(username)}`);
}

// Server settings for the login page (e.g. the Google client ID). Fetched once, then remembered.
let configPromise = null;
export function getAuthConfig() {
  configPromise ??= api('/api/auth/config').catch(() => {
    configPromise = null; // try again next time
    return { googleClientId: null };
  });
  return configPromise;
}
