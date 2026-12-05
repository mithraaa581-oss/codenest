// useChat: the conversation with the AI mentor.
// Messages are kept in a shared store (saved in this browser), so the chat survives page
// changes and refreshes. Replies are streamed: the text appears while it is being written.
import { useRef, useState } from 'react';

import { API_URL } from '../config.js';
import { createLocalStore } from '../utils/localStore.js';

export const MAX_INPUT_CHARS = 4000; // must match the server's limit
const HISTORY_SENT = 20; // how many recent messages the mentor gets to see
const MAX_STORED = 60; // older messages are forgotten so storage stays small

// Each message: { id, role: 'user' | 'assistant', content, status? }
// status: 'failed' (user message that could not be sent), 'error' / 'notice' (assistant info),
//         'stopped' (the learner pressed Stop).
export const chatStore = createLocalStore('codenest:chat', []);

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// Builds the history the server expects: real messages only, alternating user/assistant,
// starting with the user. Consecutive messages from the same role are joined together.
function buildHistory(messages) {
  const real = messages.filter(
    (m) => m.content.trim() && !(m.role === 'assistant' && (m.status === 'error' || m.status === 'notice')),
  );
  const merged = [];
  for (const m of real) {
    const last = merged.at(-1);
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else merged.push({ role: m.role, content: m.content });
  }
  let recent = merged.slice(-HISTORY_SENT);
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  return recent;
}

export function useChat() {
  const messages = chatStore.use();
  const [streaming, setStreaming] = useState(false);
  const [waking, setWaking] = useState(false); // true while waiting a long time for the first word
  const controllerRef = useRef(null);

  const patch = (id, changes) =>
    chatStore.set((list) => list.map((m) => (m.id === id ? { ...m, ...changes } : m)));

  const send = async (text, context = '') => {
    const content = text.trim().slice(0, MAX_INPUT_CHARS);
    if (!content || streaming) return;

    const userMsg = { id: newId(), role: 'user', content };
    const replyId = newId();
    const history = buildHistory([...chatStore.get().filter((m) => m.status !== 'failed'), userMsg]);
    chatStore.set((list) => [
      ...list.filter((m) => m.status !== 'failed').slice(-MAX_STORED),
      userMsg,
      { id: replyId, role: 'assistant', content: '' },
    ]);

    const controller = new AbortController();
    controllerRef.current = controller;
    setStreaming(true);
    // Free servers "sleep" when unused and can take up to a minute to wake up.
    const wakeTimer = setTimeout(() => setWaking(true), 6000);
    let reply = '';

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, context }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `The mentor is unavailable (error ${response.status}).`);
      }

      // Read the NDJSON stream: one JSON event per line.
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // the last piece may be an incomplete line
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === 'text') {
            clearTimeout(wakeTimer);
            setWaking(false);
            reply += event.text;
            patch(replyId, { content: reply });
          } else if (event.type === 'error' || event.type === 'notice') {
            // An error before any reply text: mark the question as failed so it can be retried.
            const failedNow = event.type === 'error' && !reply;
            chatStore.set((list) => [
              ...list
                .filter((m) => !(m.id === replyId && !reply))
                .map((m) => (failedNow && m.id === userMsg.id ? { ...m, status: 'failed' } : m)),
              { id: newId(), role: 'assistant', content: event.message, status: event.type },
            ]);
          }
        }
      }
    } catch (err) {
      if (controller.signal.aborted) {
        if (reply) patch(replyId, { status: 'stopped' });
        else chatStore.set((list) => list.filter((m) => m.id !== replyId));
      } else {
        // Keep the learner's message (marked failed) so they can retry it.
        chatStore.set((list) => [
          ...list.filter((m) => !(m.id === replyId && !reply)).map((m) => (m.id === userMsg.id && !reply ? { ...m, status: 'failed' } : m)),
          {
            id: newId(),
            role: 'assistant',
            status: 'error',
            content: err instanceof TypeError
              ? 'I could not reach the mentor server. Check your connection and try again.'
              : err.message,
          },
        ]);
      }
    } finally {
      clearTimeout(wakeTimer);
      setWaking(false);
      setStreaming(false);
      controllerRef.current = null;
    }
  };

  const stop = () => controllerRef.current?.abort();

  // Resend the last message that failed.
  const retry = (context) => {
    const failed = [...chatStore.get()].reverse().find((m) => m.status === 'failed');
    if (!failed) return;
    chatStore.set((list) => list.filter((m) => m.id !== failed.id && m.status !== 'error'));
    send(failed.content, context);
  };

  const clear = () => {
    stop();
    chatStore.reset();
  };

  return { messages, streaming, waking, send, stop, retry, clear };
}
