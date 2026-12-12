// Talks to Google's Gemini API and streams the reply back as it is written.
//
// Why Gemini? Its free tier lets the mentor run at no cost (with a daily limit).
// Get a free key at https://aistudio.google.com (sign in → "Get API key") and put it in
// server/.env as GEMINI_API_KEY. Never put the key in the website: anyone could copy it.
//
// We call Google's REST API with plain fetch, so no extra package is needed:
//   POST https://generativelanguage.googleapis.com/v1beta/models/<model>:streamGenerateContent?alt=sse
// "alt=sse" asks for Server-Sent Events: the answer arrives in small "data: {...}" lines.

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
const API = 'https://generativelanguage.googleapis.com/v1beta/models';

// An error whose message is safe to show the learner (details stay in the server log).
class FriendlyError extends Error {
  constructor(friendly, detail) {
    super(detail || friendly);
    this.friendly = friendly;
  }
}

function friendlyFor(status, body) {
  if (status === 429) {
    return 'The free AI limit for now has been reached. Please try again in a minute (or tomorrow, if today\'s limit is used up).';
  }
  if (status === 400 && /api key/i.test(body)) return 'The chat is not set up correctly yet (API key problem).';
  if (status === 401 || status === 403) return 'The chat is not set up correctly yet (API key problem).';
  if (status === 404) return 'The chat is set up with an AI model that does not exist (check GEMINI_MODEL).';
  if (status >= 500) return 'The AI service had a hiccup. Please try again.';
  return 'Something went wrong. Please try again.';
}

// Gemini calls the assistant "model" instead of "assistant".
const toGemini = (messages) =>
  messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));

// Sends text pieces to `onText` as they arrive. Resolves with how the reply ended,
// using the same words as the Claude version: 'end_turn', 'max_tokens' or 'refusal'.
export async function streamGeminiReply({ system, messages }, { onText, signal }) {
  let res;
  try {
    res = await fetch(`${API}/${encodeURIComponent(GEMINI_MODEL)}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: toGemini(messages),
        // A sensible size for one chat answer.
        generationConfig: { maxOutputTokens: 4096 },
      }),
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new FriendlyError('The mentor could not be reached. Please try again.', `Gemini fetch failed: ${err.message}`);
  }

  if (!res.ok) {
    const body = await res.text();
    throw new FriendlyError(friendlyFor(res.status, body), `Gemini answered ${res.status}: ${body.slice(0, 500)}`);
  }

  let stopReason = 'end_turn';
  let buffer = '';
  const decoder = new TextDecoder();

  // Read the stream piece by piece. One network piece can hold half a line, so we keep
  // the unfinished part in `buffer` until the rest arrives.
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = JSON.parse(line.slice(5));
      if (data.promptFeedback?.blockReason) stopReason = 'refusal';
      const candidate = data.candidates?.[0];
      for (const part of candidate?.content?.parts ?? []) {
        if (part.text && !part.thought) onText(part.text); // skip the model's private "thinking" notes
      }
      const finish = candidate?.finishReason;
      if (finish === 'MAX_TOKENS') stopReason = 'max_tokens';
      else if (finish && !['STOP', 'FINISH_REASON_UNSPECIFIED'].includes(finish)) stopReason = 'refusal'; // SAFETY, etc.
    }
  }
  return { stopReason };
}
