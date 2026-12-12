// CodeNest API server. It does three jobs:
//   • /api/chat   receive chat messages from the website, ask Claude, and stream the reply back
//                 (the Anthropic API key lives only here, in an environment variable)
//   • /api/auth   learner accounts: sign up, log in, log out (see auth.js)
//   • /api/me     each learner's saved progress, so it follows them to any device (see userData.js)
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import Anthropic from '@anthropic-ai/sdk';

import { validateChatRequest } from './validate.js';
import { AI_MODEL, AI_PROVIDER, streamMentorReply } from './mentor.js';
import { DB_KIND, deleteExpired } from './db.js';
import { authRouter } from './auth.js';
import { dataRouter } from './userData.js';

// Zoho Catalyst AppSail gives the port in X_ZOHO_CATALYST_LISTEN_PORT;
// most other hosts (Render, etc.) use PORT. Locally it falls back to 3001.
const PORT = Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.PORT) || 3001;

// When the built website sits next to the server in a "public" folder (the Catalyst bundle
// made by `npm run build:catalyst`), this server hosts the website too: one app, one address.
const PUBLIC_DIR = fileURLToPath(new URL('../public', import.meta.url));
const SERVE_WEBSITE = existsSync(PUBLIC_DIR);

// Which websites may call this API. In production set ALLOWED_ORIGINS to your site,
// e.g. "https://mithraaa581-oss.github.io" (no trailing slash, no /codenest path).
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

if (AI_PROVIDER === 'claude' && !/^sk-ant-(?!your-key)/.test(process.env.ANTHROPIC_API_KEY ?? '')) {
  console.warn('⚠ No AI key is set. Chat requests will fail. Add GEMINI_API_KEY (free) or ANTHROPIC_API_KEY, or MOCK_AI=1 for practice replies.');
}

const app = express();
app.set('trust proxy', 1); // hosts like Render sit behind a proxy; needed for per-visitor rate limits
app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins }));
// Each part reads the request body with its own size limit (see auth.js and userData.js).
app.use('/api/chat', express.json({ limit: '100kb' }));
app.use('/api/auth', authRouter);
app.use('/api/me/data', dataRouter);

// Health check: hosting platforms (and you) can open /api/health to see if the server is up.
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mock: AI_PROVIDER === 'mock', ai: AI_PROVIDER, db: DB_KIND });
});

// Each visitor (IP address) can send a limited number of messages, which protects your API bill.
const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: Number(process.env.CHAT_LIMIT_PER_HOUR) || 40,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'You have sent a lot of messages. Take a short break and try again in a while.' },
});

// The reply is streamed as "NDJSON": one small JSON object per line, for example
//   {"type":"text","text":"Hello"}   ...   {"type":"done"}
// so the website can show the answer while it is still being written.
app.post('/api/chat', chatLimiter, async (req, res) => {
  const parsed = validateChatRequest(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Accel-Buffering', 'no'); // ask proxies not to hold the stream back
  const send = (event) => res.write(`${JSON.stringify(event)}\n`);

  // If the learner closes the chat or presses Stop, stop generating (and stop paying).
  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableFinished) controller.abort();
  });

  try {
    const { stopReason } = await streamMentorReply(parsed, {
      onText: (text) => send({ type: 'text', text }),
      signal: controller.signal,
    });
    if (stopReason === 'refusal') {
      send({ type: 'error', message: "I can't help with that one. Try asking it in a different way, or ask me something else about your learning." });
    } else if (stopReason === 'max_tokens') {
      send({ type: 'notice', message: 'That answer was cut short. Ask me to continue if you want the rest.' });
    }
    send({ type: 'done' });
  } catch (err) {
    if (controller.signal.aborted) return res.end(); // the learner stopped it: nothing to report
    console.error('Chat error:', err);
    send({ type: 'error', message: friendlyError(err) });
  }
  res.end();
});

// Hosting the website (only in the Catalyst bundle). Any page address that is not a file,
// like /roadmap or /learn/html-basics, gets index.html so React Router can show the page.
if (SERVE_WEBSITE) {
  app.use(express.static(PUBLIC_DIR, { maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    res.sendFile('index.html', { root: PUBLIC_DIR });
  });
}

// Unknown /api addresses get a JSON answer instead of the website.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Any unexpected error (e.g. the database is down): log the details, tell the browser politely.
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That is too much data to send at once.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request was not valid JSON.' });
  console.error('Server error:', err);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
});

// Expired logins and email links are cleaned up once a day.
setInterval(() => deleteExpired().catch((err) => console.error('Session cleanup failed:', err)), 24 * 60 * 60 * 1000).unref();

// Turns API errors into messages a learner can understand (details stay in the server log).
function friendlyError(err) {
  if (err.friendly) return err.friendly; // errors from gemini.js already carry a learner-friendly message
  if (err instanceof Anthropic.RateLimitError) return 'The mentor is very busy right now. Please try again in a minute.';
  if (err instanceof Anthropic.AuthenticationError) return 'The chat is not set up correctly yet (API key problem).';
  if (err instanceof Anthropic.APIConnectionError) return 'The mentor could not be reached. Please try again.';
  if (err instanceof Anthropic.APIError && err.status >= 500) return 'The AI service had a hiccup. Please try again.';
  return 'Something went wrong. Please try again.';
}

app.listen(PORT, () => {
  console.log(`CodeNest API listening on http://localhost:${PORT}`);
  if (SERVE_WEBSITE) console.log('Also serving the website from', PUBLIC_DIR);
  console.log(`Allowed origins: ${allowedOrigins.join(', ')}`);
  console.log(`Accounts are stored in ${DB_KIND === 'postgres' ? 'PostgreSQL (DATABASE_URL)' : 'SQLite (server/data/codenest.db)'}.`);
  if (AI_PROVIDER === 'mock') console.log('Mock mode: replies are canned, no AI is called.');
  else console.log(`Mentor AI: ${AI_PROVIDER === 'gemini' ? 'Google Gemini' : 'Claude'} (${AI_MODEL})`);
});
