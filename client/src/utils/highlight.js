// Tiny syntax highlighter used by CodeBlock and TypingCode.
// It splits code into pieces (comments, strings, keywords…) using regular expressions;
// the components then wrap each piece in a <span class="tok-…"> to colour it.

// For each language: a list of [tokenType, regex]. Earlier rules win.
// The regexes must not contain capturing groups — use (?:...) for grouping.
const STRING = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/;
const NUMBER = /\b\d+(?:\.\d+)?\b/;

const JS = [
  ['comment', /\/\/.*|\/\*[\s\S]*?\*\//],
  ['string', STRING],
  ['tag', /<\/?[A-Za-z][\w.]*|\/?>/],
  ['keyword', /\b(?:const|let|var|function|return|if|else|for|of|in|while|async|await|import|from|export|default|new|throw|try|catch|true|false|null|undefined|typeof)\b/],
  ['fn', /\b[A-Za-z_$][\w$]*(?=\()/],
  ['number', NUMBER],
];

const RULES = {
  js: JS,
  jsx: JS,
  html: [
    ['comment', /<!--[\s\S]*?-->/],
    ['tag', /<\/?[A-Za-z!][\w-]*|\/?>/],
    ['attr', /\b[\w-]+(?==)/],
    ['string', /"[^"]*"/],
  ],
  css: [
    ['comment', /\/\*[\s\S]*?\*\//],
    ['string', STRING],
    ['attr', /--?[A-Za-z][\w-]*(?=\s*:)|\b[a-z-]+(?=\s*:\s*[^{]*;)/],
    ['tag', /[.#:]?[A-Za-z_][\w-]*(?=[^;{}]*\{)|\*/],
    ['number', /#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms)?\b/],
    ['fn', /\b[a-z-]+(?=\()/],
  ],
  bash: [
    ['comment', /#.*/],
    ['string', STRING],
    ['fn', /^\s*[A-Za-z_][\w.-]*/],
    ['attr', /\s--?[\w-]+/],
  ],
  sql: [
    ['comment', /--.*/],
    ['string', /'(?:''|[^'])*'/],
    ['keyword', /\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|REFERENCES|UNIQUE|NOT|NULL|DEFAULT|JOIN|ON|ORDER|BY|DESC|ASC|LIMIT|AND|OR)\b/],
    ['fn', /\b(?:SERIAL|INTEGER|TEXT|TIMESTAMP|NOW)\b/],
    ['number', NUMBER],
  ],
  json: [
    ['attr', /"(?:\\.|[^"\\])*"(?=\s*:)/],
    ['string', /"(?:\\.|[^"\\])*"/],
    ['keyword', /\b(?:true|false|null)\b/],
    ['number', NUMBER],
  ],
  markdown: [
    ['keyword', /^#{1,6} .*/],
    ['attr', /\*\*[^*]+\*\*/],
    ['string', /https?:\/\/\S+/],
    ['tag', /^\s*[-*] /],
  ],
};

// Turns source code into an array of { type, text } pieces.
export function tokenize(source, lang) {
  const rules = RULES[lang];
  if (!rules) return [{ type: null, text: source }];

  // Combine all rules into one regex: (rule1)|(rule2)|... — the group number tells us the type.
  const combined = new RegExp(rules.map(([, re]) => `(${re.source})`).join('|'), 'gm');
  const tokens = [];
  let last = 0;

  for (const match of source.matchAll(combined)) {
    if (match[0] === '') continue;
    if (match.index > last) tokens.push({ type: null, text: source.slice(last, match.index) });
    const groupIndex = match.slice(1).findIndex((g) => g !== undefined);
    tokens.push({ type: rules[groupIndex][0], text: match[0] });
    last = match.index + match[0].length;
  }
  if (last < source.length) tokens.push({ type: null, text: source.slice(last) });
  return tokens;
}
