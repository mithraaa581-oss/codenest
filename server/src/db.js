// The database: where accounts, login sessions and each learner's saved data live.
//
// Two options, chosen automatically:
//   • DATABASE_URL is set  → PostgreSQL (use this on the live site, e.g. a free Neon or Supabase database).
//   • DATABASE_URL not set → SQLite, a single file on this computer (server/data/codenest.db).
//     Perfect for development, but many hosts (like Render's free plan) wipe their disk on every
//     deploy, so the live site should use PostgreSQL or accounts would disappear.
//
// The rest of the server only calls the functions exported below (createUser, getData…),
// so it never needs to know which database is behind them.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// The tables. "IF NOT EXISTS" makes this safe to run every time the server starts.
// Times are stored as numbers (milliseconds since 1970), which both databases handle the same way.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id             TEXT PRIMARY KEY,
  username       TEXT NOT NULL UNIQUE,
  email          TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  password_hash  TEXT NOT NULL,              -- '' for accounts made with "Continue with Google"
  email_verified INTEGER NOT NULL DEFAULT 0, -- 1 once they clicked the link in our email (or used Google)
  google_id      TEXT UNIQUE,                -- Google's id for this person, if they use Google sign-in
  created_at     BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash   TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device       TEXT NOT NULL DEFAULT '',     -- e.g. "Chrome on Android", shown in the devices list
  created_at   BIGINT NOT NULL,
  last_used_at BIGINT NOT NULL,
  expires_at   BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
-- One-time links we email: "reset your password" and "verify your email".
CREATE TABLE IF NOT EXISTS email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL,                  -- 'reset' or 'verify'
  expires_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS user_data (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key        TEXT NOT NULL,
  value      TEXT NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, key)
);
`;

// Every query below is written once with "?" placeholders. Each backend turns that into
// its own style. Placeholders (instead of gluing values into the SQL text) prevent "SQL injection".
async function openPostgres(url) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({
    connectionString: url,
    // Hosted databases require an encrypted connection; a local one usually does not.
    ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false },
  });
  const toPg = (sql) => {
    let n = 0;
    return sql.replace(/\?/g, () => `$${++n}`);
  };
  await pool.query(SCHEMA);
  return {
    kind: 'postgres',
    all: async (sql, params = []) => (await pool.query(toPg(sql), params)).rows,
    run: async (sql, params = []) => {
      await pool.query(toPg(sql), params);
    },
  };
}

async function openSqlite(file) {
  const { DatabaseSync } = await import('node:sqlite');
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  db.exec(SCHEMA);
  return {
    kind: 'sqlite',
    all: async (sql, params = []) => db.prepare(sql).all(...params),
    run: async (sql, params = []) => {
      db.prepare(sql).run(...params);
    },
  };
}

const DEFAULT_SQLITE_FILE = fileURLToPath(new URL('../data/codenest.db', import.meta.url));

const db = process.env.DATABASE_URL
  ? await openPostgres(process.env.DATABASE_URL)
  : await openSqlite(process.env.SQLITE_FILE || DEFAULT_SQLITE_FILE);

export const DB_KIND = db.kind;

// ---------- Users ----------

export async function createUser({ id, username, email, name, passwordHash = '', emailVerified = false, googleId = null }) {
  const created_at = Date.now();
  await db.run(
    `INSERT INTO users (id, username, email, name, password_hash, email_verified, google_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, username, email, name, passwordHash, emailVerified ? 1 : 0, googleId, created_at],
  );
  return findUserById(id);
}

// Finds a user by username OR email (both are stored in lowercase), so either works to log in.
export async function findUserByLogin(login) {
  const [row] = await db.all('SELECT * FROM users WHERE username = ? OR email = ?', [login, login]);
  return row ?? null;
}

export async function findUserById(id) {
  const [row] = await db.all('SELECT * FROM users WHERE id = ?', [id]);
  return row ?? null;
}

export async function findUserByGoogleId(googleId) {
  const [row] = await db.all('SELECT * FROM users WHERE google_id = ?', [googleId]);
  return row ?? null;
}

export async function usernameTaken(username) {
  const rows = await db.all('SELECT 1 FROM users WHERE username = ?', [username]);
  return rows.length > 0;
}

// Connects a Google account to an existing CodeNest account with the same (Google-verified) email.
export async function linkGoogle(userId, googleId) {
  await db.run('UPDATE users SET google_id = ?, email_verified = 1 WHERE id = ?', [googleId, userId]);
}

export async function markEmailVerified(userId) {
  await db.run('UPDATE users SET email_verified = 1 WHERE id = ?', [userId]);
}

// A new password logs out every device except `keepTokenHash` (the one making the change, if any),
// in case someone else knew the old password.
export async function setPassword(userId, passwordHash, keepTokenHash = '') {
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
  await db.run('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [userId, keepTokenHash]);
}

export async function deleteUser(userId) {
  // ON DELETE CASCADE would do this too, but being explicit keeps it clear (and safe on SQLite).
  await db.run('DELETE FROM user_data WHERE user_id = ?', [userId]);
  await db.run('DELETE FROM sessions WHERE user_id = ?', [userId]);
  await db.run('DELETE FROM email_tokens WHERE user_id = ?', [userId]);
  await db.run('DELETE FROM users WHERE id = ?', [userId]);
}

// ---------- Sessions (who is logged in, on which device) ----------

export async function createSession({ tokenHash, userId, device, expiresAt }) {
  const now = Date.now();
  await db.run(
    'INSERT INTO sessions (token_hash, user_id, device, created_at, last_used_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
    [tokenHash, userId, device, now, now, expiresAt],
  );
}

// Returns the logged-in user for a session, or null if the session is unknown or expired.
export async function findSessionUser(tokenHash) {
  const [row] = await db.all(
    `SELECT u.*, s.expires_at AS session_expires_at, s.last_used_at AS session_last_used_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?`,
    [tokenHash],
  );
  if (!row) return null;
  if (Number(row.session_expires_at) < Date.now()) {
    await deleteSession(tokenHash);
    return null;
  }
  return row;
}

// "Sliding" sessions: each day you use the app, your login is extended again.
export async function touchSession(tokenHash, expiresAt) {
  await db.run('UPDATE sessions SET last_used_at = ?, expires_at = ? WHERE token_hash = ?', [Date.now(), expiresAt, tokenHash]);
}

export async function listSessions(userId) {
  return db.all(
    'SELECT token_hash, device, created_at, last_used_at FROM sessions WHERE user_id = ? AND expires_at > ? ORDER BY last_used_at DESC',
    [userId, Date.now()],
  );
}

export async function deleteSession(tokenHash) {
  await db.run('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
}

// Only deletes the session if it belongs to this user (so nobody can log out someone else).
export async function deleteUserSession(userId, tokenHash) {
  await db.run('DELETE FROM sessions WHERE user_id = ? AND token_hash = ?', [userId, tokenHash]);
}

export async function deleteOtherSessions(userId, keepTokenHash) {
  await db.run('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [userId, keepTokenHash]);
}

export async function deleteExpired() {
  await db.run('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]);
  await db.run('DELETE FROM email_tokens WHERE expires_at < ?', [Date.now()]);
}

// ---------- One-time email links ("reset password", "verify email") ----------

export async function createEmailToken({ tokenHash, userId, purpose, expiresAt }) {
  // Only the newest link of each kind works.
  await db.run('DELETE FROM email_tokens WHERE user_id = ? AND purpose = ?', [userId, purpose]);
  await db.run('INSERT INTO email_tokens (token_hash, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)', [
    tokenHash, userId, purpose, expiresAt,
  ]);
}

// Returns the user id for a valid link and deletes it, so each link works only once.
export async function useEmailToken(tokenHash, purpose) {
  const [row] = await db.all('SELECT user_id, expires_at FROM email_tokens WHERE token_hash = ? AND purpose = ?', [
    tokenHash, purpose,
  ]);
  if (!row) return null;
  await db.run('DELETE FROM email_tokens WHERE token_hash = ?', [tokenHash]);
  return Number(row.expires_at) < Date.now() ? null : row.user_id;
}

// ---------- Saved learner data ----------
// Stored as one row per "key" (progress, profile, quiz-scores…) holding JSON text.

export async function getData(userId) {
  const rows = await db.all('SELECT key, value FROM user_data WHERE user_id = ?', [userId]);
  const data = {};
  for (const row of rows) data[row.key] = JSON.parse(row.value);
  return data;
}

export async function putData(userId, entries) {
  const now = Date.now();
  for (const [key, value] of Object.entries(entries)) {
    await db.run(
      `INSERT INTO user_data (user_id, key, value, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      [userId, key, JSON.stringify(value), now],
    );
  }
}
