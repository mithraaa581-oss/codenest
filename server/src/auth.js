// Accounts: everything about logging in, mounted at /api/auth.
//
// How logging in works here:
//   1. The learner sends their username (or email) and password once (over HTTPS),
//      or signs in with Google (see google.js).
//   2. We create a SESSION: a long random "token" (like a ticket) for that device.
//   3. The website keeps the token and sends it with every request in the header
//        Authorization: Bearer <token>
//   4. requireAuth (below) looks the token up and knows who is asking.
//      Each day you use the app, the session is extended ("sliding" sessions), so you
//      stay logged in as long as you keep coming back (30 days without a visit logs you out).
//
// Security notes, in plain words:
//   • Passwords are never stored. We store a "hash" made with scrypt, a deliberately slow
//     function, so even a stolen database is very hard to turn back into passwords.
//   • Tokens and email links are stored hashed too, so the database alone cannot be used to log in.
//   • After 5 wrong passwords an account is locked for 15 minutes, to stop password guessing.
//   • A token instead of a cookie: the website (GitHub Pages) and the server (Render) live on
//     different addresses, and browsers increasingly block cookies between them.
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import express from 'express';
import { rateLimit } from 'express-rate-limit';

import * as db from './db.js';
import { passwordResetEmail, sendEmail, verifyEmail } from './mailer.js';
import { GOOGLE_CLIENT_ID, verifyGoogleIdToken } from './google.js';

const scryptAsync = promisify(scrypt);
const DAY = 24 * 60 * 60 * 1000;
const SESSION_DAYS = 30;
const RESET_MINUTES = 60;
const VERIFY_HOURS = 48;

// The address of the website, used to build the links in our emails.
// It comes from the server's settings, never from the browser: otherwise an attacker could
// make us email a link to THEIR site, carrying a real token.
const APP_URL = (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '');

export const AUTH_LIMITS = { minPassword: 8, maxPassword: 200, maxName: 40, maxEmail: 254, minUsername: 3, maxUsername: 20 };

// ---------- Passwords ----------

// Stored as "scrypt$<salt>$<hash>". The random salt makes two equal passwords hash differently.
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password.normalize('NFKC'), salt, 64);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  const [scheme, saltB64, hashB64] = String(stored).split('$');
  if (scheme !== 'scrypt' || !saltB64 || !hashB64) return false; // e.g. '' for Google-only accounts
  const expected = Buffer.from(hashB64, 'base64');
  const actual = await scryptAsync(password.normalize('NFKC'), Buffer.from(saltB64, 'base64'), expected.length);
  // timingSafeEqual takes the same time whether the first or last byte differs,
  // so an attacker cannot learn anything from how long the check takes.
  return timingSafeEqual(actual, expected);
}

// Used when the account is unknown, so "wrong username" and "wrong password" take equally long.
const DUMMY_HASH = await hashPassword('codenest-dummy-password');

// Passwords that attackers try first. A real app would check a much longer list.
const COMMON = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', '1234567890', 'qwerty123', 'qwertyuiop',
  'iloveyou', '11111111', '00000000', 'abc12345', 'abcd1234', 'welcome1', 'letmein1', 'codenest', 'codenest1',
]);

function checkNewPassword(password, user = {}) {
  if (password.length < AUTH_LIMITS.minPassword) return `Passwords need at least ${AUTH_LIMITS.minPassword} characters.`;
  if (password.length > AUTH_LIMITS.maxPassword) return 'That password is too long.';
  const lower = password.toLowerCase();
  if (COMMON.has(lower)) return 'That password is too common. Please choose something harder to guess.';
  if ((user.username && lower.includes(user.username)) || (user.email && lower === user.email)) {
    return 'Your password should not contain your username or email.';
  }
  return null;
}

// ---------- Locking an account after too many wrong passwords ----------
// Kept in the server's memory: simple, and a restart just gives everyone a fresh start.
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const failures = new Map(); // user id → { count, first, lockedUntil }

function lockedFor(userId) {
  const f = failures.get(userId);
  return f && f.lockedUntil > Date.now() ? Math.ceil((f.lockedUntil - Date.now()) / 60000) : 0;
}

function recordFailure(userId) {
  const now = Date.now();
  let f = failures.get(userId);
  if (!f || now - f.first > LOCK_MS) f = { count: 0, first: now, lockedUntil: 0 };
  f.count += 1;
  if (f.count >= MAX_FAILS) f.lockedUntil = now + LOCK_MS;
  failures.set(userId, f);
  if (failures.size > 10_000) failures.delete(failures.keys().next().value); // never grow forever
}

const lockMessage = (minutes) =>
  `Too many wrong passwords. For your safety this account is locked for ${minutes} more minute${minutes === 1 ? '' : 's'}. You can also reset your password.`;

// ---------- Sessions ----------

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const newToken = () => randomBytes(32).toString('base64url');

// A friendly device name from the browser's "User-Agent" text, e.g. "Chrome on Android".
export function deviceName(ua = '') {
  const browser =
    /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'Browser';
  const os =
    /Android/.test(ua) ? 'Android'
    : /iPhone/.test(ua) ? 'iPhone'
    : /iPad/.test(ua) ? 'iPad'
    : /Windows/.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/.test(ua) ? 'Mac'
    : /CrOS/.test(ua) ? 'Chromebook'
    : /Linux/.test(ua) ? 'Linux'
    : 'unknown device';
  return `${browser} on ${os}`;
}

async function startSession(userId, req) {
  const token = newToken();
  await db.createSession({
    tokenHash: sha256(token),
    userId,
    device: deviceName(req.get('user-agent')),
    expiresAt: Date.now() + SESSION_DAYS * DAY,
  });
  return token;
}

function tokenFrom(req) {
  const match = (req.get('authorization') ?? '').match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

// Middleware: lets the request through only for a logged-in learner, and puts them on req.user.
export async function requireAuth(req, res, next) {
  const token = tokenFrom(req);
  if (!token) return res.status(401).json({ error: 'Please log in first.' });
  try {
    const tokenHash = sha256(token);
    const user = await db.findSessionUser(tokenHash);
    if (!user) return res.status(401).json({ error: 'Your session has ended. Please log in again.' });
    // Sliding session: at most once an hour, push the expiry 30 days ahead again.
    if (Date.now() - Number(user.session_last_used_at) > 60 * 60 * 1000) {
      await db.touchSession(tokenHash, Date.now() + SESSION_DAYS * DAY);
    }
    req.user = user;
    req.tokenHash = tokenHash;
    next();
  } catch (err) {
    next(err);
  }
}

// What the website gets to see about a user (never the password hash).
const publicUser = (u) => ({
  id: u.id,
  username: u.username,
  email: u.email,
  name: u.name,
  emailVerified: Number(u.email_verified) === 1,
  hasPassword: Boolean(u.password_hash),
  googleLinked: Boolean(u.google_id),
  createdAt: Number(u.created_at),
});

// ---------- Emails with one-time links ----------

async function emailLink(user, purpose) {
  const token = newToken();
  const reset = purpose === 'reset';
  await db.createEmailToken({
    tokenHash: sha256(token),
    userId: user.id,
    purpose,
    expiresAt: Date.now() + (reset ? RESET_MINUTES * 60 * 1000 : VERIFY_HOURS * 60 * 60 * 1000),
  });
  const link = `${APP_URL}/${reset ? 'reset-password' : 'verify-email'}?token=${token}`;
  const message = reset ? passwordResetEmail({ name: user.name, link, minutes: RESET_MINUTES }) : verifyEmail({ name: user.name, link });
  await sendEmail({ to: user.email, ...message });
}

// ---------- Checking what the browser sent ----------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Usernames: letters, numbers, dots and underscores, like "priya_codes" or "arun.k".
const USERNAME_RE = /^[a-z0-9._]+$/;
const str = (v) => (typeof v === 'string' ? v : '');

function usernameProblem(username) {
  if (username.length < AUTH_LIMITS.minUsername || username.length > AUTH_LIMITS.maxUsername) {
    return `Usernames need ${AUTH_LIMITS.minUsername} to ${AUTH_LIMITS.maxUsername} characters.`;
  }
  if (!USERNAME_RE.test(username)) return 'Usernames can only use letters, numbers, dots (.) and underscores (_).';
  return null;
}

function readSignup(body) {
  const username = str(body?.username).trim().toLowerCase();
  const email = str(body?.email).trim().toLowerCase();
  const name = str(body?.name).trim().replace(/\s+/g, ' ');
  const password = str(body?.password);

  if (!name) return { error: 'Please enter your name.' };
  if (name.length > AUTH_LIMITS.maxName) return { error: `Names can be at most ${AUTH_LIMITS.maxName} characters.` };
  const badName = usernameProblem(username);
  if (badName) return { error: badName };
  if (!EMAIL_RE.test(email) || email.length > AUTH_LIMITS.maxEmail) return { error: 'Please enter a valid email address.' };
  const weak = checkNewPassword(password, { username, email });
  if (weak) return { error: weak };
  return { username, email, name, password };
}

// Makes a free username from a Google email, e.g. "priya.raman@gmail.com" → "priya.raman" (or "priya.raman2").
async function freeUsername(email) {
  let base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 16);
  if (base.length < AUTH_LIMITS.minUsername) base = `learner${base}`;
  for (let n = 1; n < 1000; n++) {
    const candidate = n === 1 ? base : `${base}${n}`;
    if (!(await db.usernameTaken(candidate))) return candidate;
  }
  return `learner${randomBytes(4).toString('hex')}`;
}

// ---------- Routes ----------

export const authRouter = express.Router();
authRouter.use(express.json({ limit: '10kb' }));

// Slows down guessing: each visitor (IP address) gets a limited number of tries.
const guessLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_LIMIT_PER_15_MIN) || 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
});
// Looser limit for harmless checks, like "is this username free?" while typing.
const lookupLimiter = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: 'draft-8', legacyHeaders: false });

// What the website needs to know before showing the login page (e.g. whether to show the Google button).
authRouter.get('/config', (req, res) => {
  res.json({ googleClientId: GOOGLE_CLIENT_ID || null });
});

// Live check on the sign-up form: "✓ priya_codes is available".
authRouter.get('/username-available', lookupLimiter, async (req, res) => {
  const username = str(req.query.username).trim().toLowerCase();
  const problem = usernameProblem(username);
  if (problem) return res.json({ available: false, reason: problem });
  const taken = await db.usernameTaken(username);
  res.json({ available: !taken, reason: taken ? 'That username is taken.' : null });
});

authRouter.post('/register', guessLimiter, async (req, res) => {
  const input = readSignup(req.body);
  if (input.error) return res.status(400).json({ error: input.error });

  if (await db.usernameTaken(input.username)) return res.status(409).json({ error: 'That username is taken. Try another one.' });
  if (await db.findUserByLogin(input.email)) {
    return res.status(409).json({ error: 'This email already has an account. Log in, or use "Forgot password?".' });
  }

  const user = await db
    .createUser({ id: randomUUID(), ...input, passwordHash: await hashPassword(input.password) })
    .catch((err) => {
      // Two sign-ups with the same name at the same moment: the database's UNIQUE rule catches it.
      if (/unique|duplicate/i.test(err.message)) return null;
      throw err;
    });
  if (!user) return res.status(409).json({ error: 'That username or email already has an account.' });

  // Ask them to confirm their email. If sending fails, the account still works: they can resend later.
  await emailLink(user, 'verify').catch((err) => console.error('Could not send the welcome email:', err));

  res.status(201).json({ token: await startSession(user.id, req), user: publicUser(user) });
});

// "login" can be the username or the email address.
authRouter.post('/login', guessLimiter, async (req, res) => {
  const login = str(req.body?.login).trim().toLowerCase();
  const password = str(req.body?.password);
  if (!login || !password || password.length > AUTH_LIMITS.maxPassword) {
    return res.status(400).json({ error: 'Please enter your username (or email) and password.' });
  }

  const user = await db.findUserByLogin(login);
  const locked = user ? lockedFor(user.id) : 0;
  if (locked) return res.status(429).json({ error: lockMessage(locked) });

  const ok = await verifyPassword(password, user?.password_hash || DUMMY_HASH);
  if (!user || !ok) {
    if (user) {
      recordFailure(user.id);
      const nowLocked = lockedFor(user.id);
      if (nowLocked) return res.status(429).json({ error: lockMessage(nowLocked) });
      if (!user.password_hash) {
        return res.status(401).json({ error: 'This account uses "Continue with Google". Sign in with Google, or use "Forgot password?" to add a password.' });
      }
    }
    // Same message for both mistakes, so nobody can test which usernames exist.
    return res.status(401).json({ error: 'That username and password do not match.' });
  }

  failures.delete(user.id);
  res.json({ token: await startSession(user.id, req), user: publicUser(user) });
});

// "Continue with Google": the website sends the ID token Google gave it.
authRouter.post('/google', guessLimiter, async (req, res) => {
  let google;
  try {
    google = await verifyGoogleIdToken(str(req.body?.credential));
  } catch (err) {
    console.warn('Google sign-in rejected:', err.message);
    return res.status(401).json({ error: 'Google sign-in did not work. Please try again.' });
  }
  if (!google.emailVerified) return res.status(401).json({ error: 'Please verify your email with Google first.' });

  let user = await db.findUserByGoogleId(google.googleId);
  let isNew = false;
  if (!user) {
    const sameEmail = await db.findUserByLogin(google.email);
    if (sameEmail) {
      // Google has confirmed they own this email, so it is safe to connect it to their account.
      await db.linkGoogle(sameEmail.id, google.googleId);
      user = await db.findUserById(sameEmail.id);
    } else {
      user = await db.createUser({
        id: randomUUID(),
        username: await freeUsername(google.email),
        email: google.email,
        name: google.name,
        emailVerified: true,
        googleId: google.googleId,
      });
      isNew = true;
    }
  }
  failures.delete(user.id);
  res.status(isNew ? 201 : 200).json({ token: await startSession(user.id, req), user: publicUser(user), isNew });
});

authRouter.post('/logout', requireAuth, async (req, res) => {
  await db.deleteSession(req.tokenHash);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// ---------- Devices ("where am I logged in?") ----------

authRouter.get('/sessions', requireAuth, async (req, res) => {
  const sessions = await db.listSessions(req.user.id);
  res.json({
    sessions: sessions.map((s) => ({
      id: s.token_hash, // a hash: it identifies the session but cannot be used to log in
      device: s.device || 'Unknown device',
      createdAt: Number(s.created_at),
      lastUsedAt: Number(s.last_used_at),
      current: s.token_hash === req.tokenHash,
    })),
  });
});

authRouter.delete('/sessions/:id', requireAuth, async (req, res) => {
  await db.deleteUserSession(req.user.id, req.params.id);
  res.json({ ok: true });
});

authRouter.post('/logout-others', requireAuth, async (req, res) => {
  await db.deleteOtherSessions(req.user.id, req.tokenHash);
  res.json({ ok: true });
});

// ---------- Change password (while logged in) ----------
// Accounts made with Google have no password yet: they can set one without a "current password".
authRouter.post('/change-password', requireAuth, guessLimiter, async (req, res) => {
  const current = str(req.body?.currentPassword);
  const next = str(req.body?.newPassword);
  if (req.user.password_hash) {
    const locked = lockedFor(req.user.id);
    if (locked) return res.status(429).json({ error: lockMessage(locked) });
    if (!(await verifyPassword(current, req.user.password_hash))) {
      recordFailure(req.user.id);
      return res.status(403).json({ error: 'Your current password is not correct.' });
    }
  }
  const weak = checkNewPassword(next, req.user);
  if (weak) return res.status(400).json({ error: weak });

  await db.setPassword(req.user.id, await hashPassword(next), req.tokenHash); // other devices are logged out
  res.json({ ok: true, user: publicUser(await db.findUserById(req.user.id)) });
});

// ---------- Email verification ----------

authRouter.post('/verify-email/send', requireAuth, guessLimiter, async (req, res) => {
  if (Number(req.user.email_verified) === 1) return res.json({ ok: true, message: 'Your email is already confirmed.' });
  try {
    await emailLink(req.user, 'verify');
  } catch (err) {
    console.error('Could not send the verification email:', err);
    return res.status(502).json({ error: 'We could not send the email right now. Please try again later.' });
  }
  res.json({ ok: true, message: `We sent a confirmation link to ${req.user.email}.` });
});

// The link in the email opens the website, which sends the token here. No login needed:
// people often open the email on their phone.
authRouter.post('/verify-email', guessLimiter, async (req, res) => {
  const token = str(req.body?.token);
  const userId = token ? await db.useEmailToken(sha256(token), 'verify') : null;
  if (!userId) return res.status(400).json({ error: 'This confirmation link is invalid or has expired. Send a new one from your profile.' });
  await db.markEmailVerified(userId);
  res.json({ ok: true });
});

// ---------- Forgot password ----------
// Step 1: the learner types their username or email; we email a one-time link.
// We always answer the same way, whether the account exists or not, so this page
// cannot be used to find out who has an account.
authRouter.post('/forgot-password', guessLimiter, async (req, res) => {
  const login = str(req.body?.login).trim().toLowerCase();
  if (!login) return res.status(400).json({ error: 'Please enter your username or email.' });

  const user = await db.findUserByLogin(login);
  if (user) {
    try {
      await emailLink(user, 'reset');
    } catch (err) {
      console.error('Could not send the reset email:', err);
      return res.status(502).json({ error: 'We could not send the email right now. Please try again later.' });
    }
  }
  res.json({ ok: true, message: 'If that account exists, we have emailed it a link to reset the password. Check your inbox (and spam folder).' });
});

// Step 2: the link opens the website's reset page, which sends the token and the new password.
authRouter.post('/reset-password', guessLimiter, async (req, res) => {
  const token = str(req.body?.token);
  const password = str(req.body?.password);
  const tooShort = checkNewPassword(password);
  if (tooShort) return res.status(400).json({ error: tooShort });

  const userId = token ? await db.useEmailToken(sha256(token), 'reset') : null;
  const user = userId ? await db.findUserById(userId) : null;
  if (!user) return res.status(400).json({ error: 'This reset link is invalid or has expired. Ask for a new one.' });
  const weak = checkNewPassword(password, user);
  if (weak) {
    // Give the link back for a few minutes, so they can try another password without a new email.
    await db.createEmailToken({ tokenHash: sha256(token), userId: user.id, purpose: 'reset', expiresAt: Date.now() + 10 * 60 * 1000 });
    return res.status(400).json({ error: weak });
  }

  await db.setPassword(user.id, await hashPassword(password)); // logs out every device
  await db.markEmailVerified(user.id); // they clicked a link we emailed, so the email is theirs
  failures.delete(user.id);
  // Log the learner straight in with the new password.
  res.json({ token: await startSession(user.id, req), user: publicUser(await db.findUserById(user.id)) });
});

// ---------- Delete account ----------
// Needs the password again (or, for Google-only accounts, typing the username),
// so a borrowed, logged-in laptop is not enough.
authRouter.delete('/me', requireAuth, async (req, res) => {
  const confirmed = req.user.password_hash
    ? await verifyPassword(str(req.body?.password), req.user.password_hash)
    : str(req.body?.confirm).trim().toLowerCase() === req.user.username;
  if (!confirmed) {
    return res.status(403).json({ error: req.user.password_hash ? 'That password is not correct.' : 'Type your username exactly to confirm.' });
  }
  await db.deleteUser(req.user.id);
  res.json({ ok: true });
});
