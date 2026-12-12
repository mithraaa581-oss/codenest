// The learner's saved data: roadmap progress, profile, quiz scores, streak, watched videos…
//
//   GET /api/me/data   → { data: { progress: [...], profile: {...}, ... } }
//   PUT /api/me/data   ← { data: { progress: [...] } }   (only the parts that changed)
//
// The website keeps working from the browser's own storage and copies changes here,
// so the same progress shows up on every phone or computer the learner logs in on.
import express from 'express';

import * as db from './db.js';
import { requireAuth } from './auth.js';

// Only these parts are accepted. Each matches a store in client/src/hooks (codenest:<key>).
// The chat history is left out on purpose: it is long and stays private to the device.
export const SYNCED_KEYS = [
  'progress',
  'profile',
  'quiz-scores',
  'activity',
  'watched',
  'video-language',
  'track-progress',
  'flashcards',
  'daily',
];

const MAX_KEY_BYTES = 300_000; // the profile photo alone can be ~40 KB

export const dataRouter = express.Router();
dataRouter.use(requireAuth, express.json({ limit: '1mb' }));

dataRouter.get('/', async (req, res) => {
  res.json({ data: await db.getData(req.user.id) });
});

dataRouter.put('/', async (req, res) => {
  const data = req.body?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ error: 'Send { "data": { ... } }.' });
  }
  for (const [key, value] of Object.entries(data)) {
    if (!SYNCED_KEYS.includes(key)) return res.status(400).json({ error: `Unknown data "${key}".` });
    if (value === undefined || JSON.stringify(value).length > MAX_KEY_BYTES) {
      return res.status(413).json({ error: `"${key}" is too large to save.` });
    }
  }
  await db.putData(req.user.id, data);
  res.json({ ok: true });
});
