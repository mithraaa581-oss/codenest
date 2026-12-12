// Talks to the AI and streams the reply back as it is written.
//
// Which AI answers is chosen from the server's settings (server/.env, or the host's settings):
//   MOCK_AI=1        → practice replies, no AI and no cost
//   GEMINI_API_KEY   → Google Gemini (has a free tier; see gemini.js)
//   ANTHROPIC_API_KEY → Claude
import Anthropic from '@anthropic-ai/sdk';

import { SYSTEM_PROMPT } from './prompt.js';
import { GEMINI_MODEL, streamGeminiReply } from './gemini.js';

export const AI_PROVIDER =
  process.env.MOCK_AI === '1' ? 'mock' : process.env.GEMINI_API_KEY ? 'gemini' : 'claude';

// The client reads ANTHROPIC_API_KEY from the environment. Never put the key in code.
const client = AI_PROVIDER === 'claude' ? new Anthropic() : null;

const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';
export const AI_MODEL = AI_PROVIDER === 'gemini' ? GEMINI_MODEL : AI_PROVIDER === 'claude' ? MODEL : 'none';

// Sends text pieces to `onText` as they arrive. Resolves with how the reply ended.
// `signal` lets us stop generating (and stop paying) when the learner closes the chat.
export async function streamMentorReply({ messages, context }, { onText, signal }) {
  if (AI_PROVIDER === 'mock') return mockReply(messages, onText, signal);

  // Tell the mentor which page the learner is on, without changing the cached system prompt.
  const history = context
    ? [...messages.slice(0, -1), withContext(messages.at(-1), context)]
    : messages;

  if (AI_PROVIDER === 'gemini') return streamGeminiReply({ system: SYSTEM_PROMPT, messages: history }, { onText, signal });

  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      // A public website pays for every reply, so keep each one to a sensible size.
      max_tokens: 4096,
      // Chat answers do not need deep deliberation; "low" keeps replies quick and cheap.
      output_config: { effort: 'low' },
      // Cache the (unchanging) system prompt: later requests reuse it at a lower price.
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages: history,
      // If a safety check declines a request, let the API retry on the recommended
      // fallback model instead of failing.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    },
    { signal },
  );

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      onText(event.delta.text);
    }
  }

  const final = await stream.finalMessage();
  return { stopReason: final.stop_reason };
}

function withContext(message, context) {
  return {
    role: 'user',
    content: `${message.content}\n\n(Context from the website, not written by the learner: they are currently on "${context}".)`,
  };
}

// MOCK_AI=1 streams a canned answer, so the chat can be developed and tested without an
// API key or any cost.
async function mockReply(messages, onText, signal) {
  const question = messages.at(-1).content;
  const reply = `Great question! *(This is a practice reply: the server is in mock mode, so no AI was called.)*

You asked: "${question.slice(0, 80)}"

Here is a tiny example so you can see code formatting:

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
console.log(greet('CodeNest'));
\`\`\`

- Take it **one small step** at a time.
- Feeling stuck is normal. It means you are learning.`;

  for (const word of reply.split(/(?<=\s)/)) {
    if (signal?.aborted) break;
    onText(word);
    await new Promise((r) => setTimeout(r, 12));
  }
  return { stopReason: 'end_turn' };
}
