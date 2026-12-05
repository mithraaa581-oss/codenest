// ChatWidget: the floating "Ask the Mentor" button and chat panel, shown on every page.
// Other components can open it with openMentorChat() from utils/chatEvents.js.
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowUp, Bot, HeartHandshake, Lightbulb, MessageCircleQuestion, RotateCcw, Sparkles, Square, X,
} from 'lucide-react';

import { CHAT_ENABLED } from '../../config.js';
import { findTopic } from '../../data/roadmap.js';
import { MAX_INPUT_CHARS, useChat } from '../../hooks/useChat.js';
import { useProfile } from '../../hooks/useProfile.js';
import Avatar from '../Avatar.jsx';
import Markdown from './Markdown.jsx';
import { OPEN_CHAT_EVENT } from '../../utils/chatEvents.js';
import './ChatWidget.css';

const BOOST_PROMPTS = [
  "I feel like I'm not smart enough to learn coding.",
  "I'm overwhelmed and don't know where to start.",
  'I keep forgetting what I learn. Is that normal?',
  "I've been stuck on a bug for hours and want to give up.",
];

// Describes where the learner is, so the mentor can tailor its answers.
function pageContext(pathname) {
  const lesson = pathname.match(/^\/learn\/([\w-]+)/);
  if (lesson) {
    const topic = findTopic(lesson[1]);
    if (topic) return { label: `Lesson: ${topic.title} (stage: ${topic.stage.title})`, topic };
  }
  const pages = { '/': 'Home page', '/roadmap': 'Roadmap', '/practice': 'Practice quizzes', '/projects': 'Projects', '/profile': 'Their profile' };
  return { label: pages[pathname] ?? '', topic: null };
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, streaming, waking, send, stop, retry, clear } = useChat();
  const { profile } = useProfile();
  const { pathname } = useLocation();
  const { label: context, topic } = pageContext(pathname);

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const launcherRef = useRef(null);

  const doubtPrompts = topic
    ? [`Can you explain "${topic.title}" in simpler words?`, `Give me a tiny exercise to practise ${topic.title}.`, 'What should I learn right after this lesson?']
    : ['What is the difference between HTML, CSS and JavaScript?', 'How do I fix "undefined is not a function"?', 'What should I build for my first project?'];

  const submit = (text) => {
    if (!text.trim() || streaming || !CHAT_ENABLED) return;
    send(text, context);
    setInput('');
  };

  // Open from other parts of the site (see utils/chatEvents.js).
  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      if (e.detail?.question) send(e.detail.question, context);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  });

  // Focus the text box when the panel opens; give focus back to the button when it closes.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Keep the newest message in view while the reply streams in.
  useEffect(() => {
    const list = listRef.current;
    // Empty chat: show the greeting from the top. Otherwise follow the newest message.
    if (list) list.scrollTop = messages.length ? list.scrollHeight : 0;
  }, [messages, open, waking]);

  // Grow the text box with its content (up to a limit set in CSS).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [input]);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  const onKeyDown = (e) => {
    // Enter sends; Shift+Enter makes a new line.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(input);
    }
  };

  const firstName = profile.name.trim().split(/\s+/)[0];
  const hasFailed = messages.some((m) => m.status === 'failed');
  const lastIsEmptyReply = streaming && messages.at(-1)?.role === 'assistant' && !messages.at(-1).content;

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          className="chat-launcher"
          onClick={() => setOpen(true)}
          aria-label="Open the CodeNest Mentor chat"
        >
          <Sparkles size={20} aria-hidden />
          <span className="chat-launcher__label">Ask the Mentor</span>
        </button>
      )}

      {open && (
        <section
          className="chat-panel"
          role="dialog"
          aria-label="CodeNest Mentor chat"
          onKeyDown={(e) => e.key === 'Escape' && close()}
        >
          <header className="chat-panel__header">
            <span className="chat-panel__bot" aria-hidden><Bot size={22} /></span>
            <div className="chat-panel__title">
              <strong>CodeNest Mentor</strong>
              <span>{streaming ? 'Typing…' : 'Coding doubts · a boost when you need one'}</span>
            </div>
            {messages.length > 0 && (
              <button type="button" className="chat-panel__icon" onClick={clear} title="New chat" aria-label="Start a new chat">
                <RotateCcw size={18} aria-hidden />
              </button>
            )}
            <button type="button" className="chat-panel__icon" onClick={close} title="Close (Esc)" aria-label="Close chat">
              <X size={20} aria-hidden />
            </button>
          </header>

          <div className="chat-panel__body" ref={listRef} role="log" aria-live="polite" aria-busy={streaming}>
            {!CHAT_ENABLED ? (
              <div className="chat-empty">
                <span className="chat-empty__icon"><Bot size={30} aria-hidden /></span>
                <h2>The mentor is not connected yet</h2>
                <p>This copy of CodeNest was built without a mentor server address (VITE_API_URL). See the README to set it up.</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="chat-empty">
                <span className="chat-empty__icon"><Sparkles size={30} aria-hidden /></span>
                <h2>Hi{firstName ? ` ${firstName}` : ''}! How can I help?</h2>
                <p>Ask me anything you are unsure about, or tell me how your learning is going. Stuck, tired or doubting yourself? That is part of learning, and we can work through it together.</p>

                <div className="chat-suggest">
                  <span className="chat-suggest__label"><Lightbulb size={15} aria-hidden /> Clear a doubt</span>
                  {doubtPrompts.map((p) => (
                    <button key={p} type="button" className="chat-chip" onClick={() => submit(p)}>{p}</button>
                  ))}
                </div>
                <div className="chat-suggest chat-suggest--boost">
                  <span className="chat-suggest__label"><HeartHandshake size={15} aria-hidden /> Need a boost?</span>
                  {BOOST_PROMPTS.map((p) => (
                    <button key={p} type="button" className="chat-chip" onClick={() => submit(p)}>{p}</button>
                  ))}
                </div>
              </div>
            ) : (
              <ol className="chat-messages">
                {messages.map((m) => {
                  if (m.role === 'assistant' && !m.content) return null; // the typing dots show instead
                  if (m.role === 'user') {
                    return (
                      <li key={m.id} className={`chat-msg chat-msg--user ${m.status === 'failed' ? 'is-failed' : ''}`}>
                        <div className="chat-msg__bubble">{m.content}</div>
                        <Avatar name={profile.name} color={profile.color} photo={profile.photo} size={28} />
                      </li>
                    );
                  }
                  return (
                    <li key={m.id} className={`chat-msg chat-msg--bot ${m.status ? `is-${m.status}` : ''}`}>
                      <span className="chat-msg__avatar" aria-hidden><Bot size={16} /></span>
                      <div className="chat-msg__bubble">
                        <span className="sr-only">Mentor: </span>
                        {m.status === 'error' || m.status === 'notice' ? <p>{m.content}</p> : <Markdown text={m.content} />}
                        {m.status === 'stopped' && <span className="chat-msg__meta">Stopped</span>}
                      </div>
                    </li>
                  );
                })}
                {lastIsEmptyReply && (
                  <li className="chat-msg chat-msg--bot">
                    <span className="chat-msg__avatar" aria-hidden><Bot size={16} /></span>
                    <div className="chat-msg__bubble chat-typing">
                      <span className="sr-only">The mentor is typing</span>
                      <i /><i /><i />
                      {waking && <span className="chat-typing__note">Waking up the mentor… the first reply can take up to a minute.</span>}
                    </div>
                  </li>
                )}
              </ol>
            )}
          </div>

          {hasFailed && !streaming && (
            <button type="button" className="chat-retry" onClick={() => retry(context)}>
              <RotateCcw size={14} aria-hidden /> Retry sending
            </button>
          )}

          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
            <label htmlFor="chat-text" className="sr-only">Message the mentor</label>
            <textarea
              id="chat-text"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_INPUT_CHARS}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={CHAT_ENABLED ? 'Ask a question or share how you feel…' : 'Chat unavailable'}
              disabled={!CHAT_ENABLED}
            />
            {streaming ? (
              <button type="button" className="chat-send chat-send--stop" onClick={stop} aria-label="Stop the reply">
                <Square size={14} fill="currentColor" aria-hidden />
              </button>
            ) : (
              <button type="submit" className="chat-send" disabled={!input.trim() || !CHAT_ENABLED} aria-label="Send message">
                <ArrowUp size={18} aria-hidden />
              </button>
            )}
          </form>
          <p className="chat-panel__note">
            <MessageCircleQuestion size={12} aria-hidden /> AI can make mistakes. If you are really struggling, please also talk to someone you trust.
            {input.length > MAX_INPUT_CHARS * 0.8 && <span> · {input.length}/{MAX_INPUT_CHARS}</span>}
          </p>
        </section>
      )}
    </>
  );
}
