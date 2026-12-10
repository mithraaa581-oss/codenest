// CodeBlock: shows code with coloured syntax, a title bar and a "Copy" button.
// Highlighting is done by tokenize() in utils/highlight.js.
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

import { tokenize } from '../utils/highlight.js';
import './CodeBlock.css';

const LANG_LABEL = { js: 'JavaScript', jsx: 'React JSX', html: 'HTML', css: 'CSS', bash: 'Terminal', sql: 'SQL', json: 'JSON', markdown: 'Markdown', python: 'Python', java: 'Java', cpp: 'C++', text: 'Output' };

export default function CodeBlock({ code, lang = 'js', title, showLineNumbers = true }) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked (e.g. non-HTTPS pages); silently ignore.
    }
  };

  return (
    <figure className="code-block">
      <figcaption className="code-block__bar">
        <span className="code-block__dots" aria-hidden>
          <i /><i /><i />
        </span>
        <span className="code-block__title">{title ?? LANG_LABEL[lang]}</span>
        <span className="code-block__lang">{LANG_LABEL[lang] ?? lang}</span>
        <button type="button" className="code-block__copy" onClick={copy}>
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>

      <pre className="code-block__pre" tabIndex={0}>
        <code>
          {lines.map((line, i) => (
            <span key={i} className="code-block__line">
              {showLineNumbers && <span className="code-block__num" aria-hidden>{i + 1}</span>}
              <span>
                {tokenize(line, lang).map((t, j) =>
                  t.type ? <span key={j} className={`tok-${t.type}`}>{t.text}</span> : t.text,
                )}
                {line === '' && ' '}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
