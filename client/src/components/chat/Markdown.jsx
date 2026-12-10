// Markdown: turns the mentor's Markdown reply into React elements.
// We build elements ourselves instead of injecting HTML, so a reply can never run scripts.
// Supported: paragraphs, - / 1. lists, ```code blocks```, `inline code`, **bold**, *italic*, [links](https://…).
import CodeBlock from '../CodeBlock.jsx';

const LANG_ALIASES = { javascript: 'js', typescript: 'js', ts: 'js', tsx: 'jsx', sh: 'bash', shell: 'bash', zsh: 'bash', md: 'markdown', py: 'python', 'c++': 'cpp', c: 'cpp', cc: 'cpp' };

// Inline formatting inside one line of text.
function renderInline(text, keyPrefix) {
  const parts = [];
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let last = 0;
  let i = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${i++}`;
    if (match[1]) parts.push(<code key={key}>{token.slice(1, -1)}</code>);
    else if (match[2]) parts.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    else if (match[3]) parts.push(<em key={key}>{token.slice(1, -1)}</em>);
    else {
      const [, label, href] = token.match(/\[([^\]]+)\]\(([^)]+)\)/);
      parts.push(<a key={key} href={href} target="_blank" rel="noopener noreferrer">{label}</a>);
    }
    last = match.index + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// Splits the text into blocks: code, lists and paragraphs.
function parseBlocks(source) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^\s*```\s*([\w+-]*)/);
    if (fence) {
      const code = [];
      i++;
      // While a reply is still streaming the closing ``` may not exist yet: take the rest.
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++;
      const lang = fence[1].toLowerCase();
      blocks.push({ type: 'code', lang: LANG_ALIASES[lang] ?? (lang || 'js'), code: code.join('\n') });
    } else if (/^\s*[-*•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*•]\s+/, ''));
      blocks.push({ type: 'ul', items });
    } else if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      blocks.push({ type: 'ol', items });
    } else if (line.trim() === '') {
      i++;
    } else {
      const para = [];
      while (
        i < lines.length && lines[i].trim() !== '' &&
        !/^\s*```/.test(lines[i]) && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i])
      ) para.push(lines[i++]);
      // Treat "# Heading" lines as bold text: headings are too big inside a chat bubble.
      blocks.push({ type: 'p', text: para.join('\n').replace(/^#{1,6}\s+(.*)$/gm, '**$1**') });
    }
  }
  return blocks;
}

export default function Markdown({ text }) {
  return parseBlocks(text).map((block, b) => {
    if (block.type === 'code') {
      return <CodeBlock key={b} code={block.code} lang={block.lang} showLineNumbers={false} />;
    }
    if (block.type === 'ul' || block.type === 'ol') {
      const List = block.type;
      return (
        <List key={b}>
          {block.items.map((item, j) => <li key={j}>{renderInline(item, `${b}-${j}`)}</li>)}
        </List>
      );
    }
    // Keep single line breaks inside a paragraph.
    return (
      <p key={b}>
        {block.text.split('\n').map((line, j) => (
          <span key={j}>{j > 0 && <br />}{renderInline(line, `${b}-${j}`)}</span>
        ))}
      </p>
    );
  });
}
