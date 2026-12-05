// Checks the chat request coming from the browser.
// Never trust data from a browser: anyone can send anything to a public API.
// Limits also keep the cost of each request predictable.

export const LIMITS = {
  maxMessages: 30, // conversation turns kept (older ones are dropped by the website)
  maxMessageChars: 4000, // one message
  maxTotalChars: 24000, // the whole conversation
  maxContextChars: 120, // the "current page" hint
};

// Returns { messages, context } on success, or { error } with a friendly message.
export function validateChatRequest(body) {
  if (!body || !Array.isArray(body.messages)) {
    return { error: 'Request must include a messages array.' };
  }
  const { messages } = body;
  if (messages.length === 0 || messages.length > LIMITS.maxMessages) {
    return { error: `Send between 1 and ${LIMITS.maxMessages} messages.` };
  }

  let total = 0;
  const clean = [];
  for (const [i, m] of messages.entries()) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') {
      return { error: 'Each message needs a role (user or assistant) and text content.' };
    }
    const content = m.content.trim();
    if (!content) return { error: 'Messages cannot be empty.' };
    if (content.length > LIMITS.maxMessageChars) {
      return { error: `Messages can be at most ${LIMITS.maxMessageChars} characters.` };
    }
    // The conversation must alternate user / assistant, starting and ending with the user.
    const expected = i % 2 === 0 ? 'user' : 'assistant';
    if (m.role !== expected) return { error: 'Messages must alternate between user and assistant.' };
    total += content.length;
    clean.push({ role: m.role, content });
  }
  if (clean.at(-1).role !== 'user') return { error: 'The last message must be from the user.' };
  if (total > LIMITS.maxTotalChars) {
    return { error: 'This conversation is too long. Start a new chat to continue.' };
  }

  // Optional hint about where the learner is on the site, e.g. "Lesson: Git & GitHub".
  const context =
    typeof body.context === 'string' ? body.context.slice(0, LIMITS.maxContextChars).trim() : '';

  return { messages: clean, context };
}
