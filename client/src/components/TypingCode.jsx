// TypingCode: an editor window where code appears as if someone is typing it.
// A timer adds one more character every few milliseconds; tokenize() colours it.
import { useEffect, useState } from 'react';

import { tokenize } from '../utils/highlight.js';

const SNIPPET = `// Your journey, in code
const you = {
  name: 'Future Developer',
  skills: [],
};

for (const stage of roadmap) {
  you.skills.push(...stage.topics);
}

await build('your first full-stack app');
console.log('🚀 Hired!');`;

export default function TypingCode() {
  // If the user prefers reduced motion, show the whole snippet straight away.
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [count, setCount] = useState(reduce ? SNIPPET.length : 0);

  useEffect(() => {
    if (count >= SNIPPET.length) return;
    // Pause a little longer at line breaks, which feels more natural.
    const delay = SNIPPET[count] === '\n' ? 140 : 28;
    const timer = setTimeout(() => setCount((c) => c + 1), delay);
    return () => clearTimeout(timer); // cleanup: stop the timer if the component disappears
  }, [count]);

  const visible = SNIPPET.slice(0, count);
  const lines = visible.split('\n');
  const typing = count < SNIPPET.length;

  return (
    <div className="typing-code" aria-label="Animated code example" role="img">
      <div className="typing-code__bar" aria-hidden>
        <i /><i /><i />
        <span>journey.js</span>
      </div>
      <pre aria-hidden>
        {lines.map((line, i) => (
          <div key={i} className="typing-code__line">
            <span className="typing-code__num">{i + 1}</span>
            <span>
              {tokenize(line, 'js').map((t, j) =>
                t.type ? <span key={j} className={`tok-${t.type}`}>{t.text}</span> : t.text,
              )}
              {i === lines.length - 1 && <span className={`typing-code__caret ${typing ? '' : 'is-idle'}`} />}
            </span>
          </div>
        ))}
      </pre>
    </div>
  );
}
