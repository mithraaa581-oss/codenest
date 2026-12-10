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

// Java and C++ share the C-style comments, strings and function-call rules.
const C_COMMENT = /\/\/.*|\/\*[\s\S]*?\*\//;
const C_STRING = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])'/;
const CALL = /\b[A-Za-z_]\w*(?=\()/;

const PYTHON = [
  ['comment', /#.*/],
  ['string', /[fFrRbB]?"""[\s\S]*?"""|[fFrRbB]?'(?:\\.|[^'\\\n])*'|[fFrRbB]?"(?:\\.|[^"\\\n])*"/],
  ['keyword', /\b(?:def|return|if|elif|else|for|while|in|not|and|or|import|from|as|class|True|False|None|try|except|finally|with|lambda|pass|break|continue|is|global|yield)\b/],
  ['fn', CALL],
  ['number', NUMBER],
];

const JAVA = [
  ['comment', C_COMMENT],
  ['string', C_STRING],
  ['keyword', /\b(?:public|private|protected|static|final|void|class|interface|new|return|if|else|for|while|do|switch|case|default|break|continue|int|double|float|long|char|boolean|String|true|false|null|import|package|this|extends|implements|var|try|catch|throw)\b/],
  ['fn', CALL],
  ['number', NUMBER],
];

const CPP = [
  ['comment', C_COMMENT],
  ['tag', /#\s*include\s*<[^>]+>|#\w+/], // preprocessor lines such as #include <iostream>
  ['string', C_STRING],
  ['keyword', /\b(?:int|double|float|char|bool|void|auto|const|return|if|else|for|while|do|switch|case|default|break|continue|true|false|nullptr|using|namespace|std|class|struct|public|private|new|delete|string|vector|cout|cin|endl)\b/],
  ['fn', CALL],
  ['number', NUMBER],
];

const RULES = {
  js: JS,
  jsx: JS,
  python: PYTHON,
  java: JAVA,
  cpp: CPP,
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
