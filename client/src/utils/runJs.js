// runJs: runs a learner's JavaScript safely and collects what it prints.
//
// Why a Web Worker? A worker is a separate background thread with no access to the page.
// If the code has an infinite loop, only the worker gets stuck, and we can simply
// terminate() it after a time limit. Running the code on the page itself would freeze the tab.

// This code runs INSIDE the worker. It replaces console.log & friends so that every
// message is sent back to the page with postMessage instead of going to DevTools.
const WORKER_SOURCE = `
const format = (value) => {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return value.name + ': ' + value.message;
  if (typeof value === 'function') return value.toString();
  if (typeof value === 'undefined') return 'undefined';
  if (typeof value === 'bigint') return value + 'n';
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};
const send = (level) => (...args) => postMessage({ type: 'line', level, text: args.map(format).join(' ') });
console.log = send('log');
console.info = send('log');
console.debug = send('log');
console.table = send('log');
console.warn = send('warn');
console.error = send('error');
self.onerror = (message) => { postMessage({ type: 'line', level: 'error', text: String(message) }); return true; };
self.onunhandledrejection = (e) => postMessage({ type: 'line', level: 'error', text: 'Uncaught (in promise) ' + format(e.reason) });

onmessage = async (event) => {
  // An async function lets learners use await at the top level of their code.
  const AsyncFunction = (async () => {}).constructor;
  try {
    await new AsyncFunction(event.data)();
  } catch (err) {
    postMessage({ type: 'line', level: 'error', text: format(err) });
  }
  postMessage({ type: 'done' });
};
`;

let workerUrl = null; // the worker's code is turned into a URL once and reused

const MAX_LINES = 500; // stop collecting output if a loop prints thousands of lines

/**
 * Runs `code` and calls onLine({ level, text }) for every printed line.
 * The promise resolves with { timedOut: false } as soon as the code finishes, or with
 * { timedOut: true } if it is still running after `timeLimit` ms (probably an endless loop).
 * After finishing, the worker stays alive for `grace` ms so setTimeout callbacks can still print.
 * Returns { promise, stop }: stop() ends everything at once (Stop button, or a new run).
 */
export function runJs(code, onLine, { timeLimit = 4000, grace = 3000 } = {}) {
  workerUrl ??= URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
  const worker = new Worker(workerUrl);
  let lines = 0;
  let resolve;
  let resolved = false;
  let graceTimer;

  const promise = new Promise((r) => { resolve = r; });
  const settle = (result) => {
    if (resolved) return;
    resolved = true;
    clearTimeout(limitTimer);
    resolve(result);
  };
  const kill = () => {
    clearTimeout(graceTimer);
    worker.terminate();
  };

  const limitTimer = setTimeout(() => {
    kill();
    settle({ timedOut: true });
  }, timeLimit);

  worker.onmessage = ({ data }) => {
    if (data.type === 'line') {
      lines += 1;
      if (lines <= MAX_LINES) onLine({ level: data.level, text: data.text });
      else if (lines === MAX_LINES + 1) onLine({ level: 'warn', text: `Output limited to ${MAX_LINES} lines.` });
    } else if (data.type === 'done') {
      settle({ timedOut: false });
      graceTimer = setTimeout(kill, grace);
    }
  };
  worker.onerror = (e) => {
    e.preventDefault();
    onLine({ level: 'error', text: e.message || 'Your code could not run.' });
    kill();
    settle({ timedOut: false });
  };

  worker.postMessage(code);
  return {
    promise,
    stop: () => {
      kill();
      settle({ timedOut: false, stopped: true });
    },
  };
}
