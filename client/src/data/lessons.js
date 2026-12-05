// LESSON CONTENT
// One entry per roadmap topic, keyed by the topic's id from roadmap.js.
//   minutes – rough reading + trying time
//   intro   – paragraphs explaining the idea in plain words
//   points  – the key things to remember
//   code    – a runnable example ({ lang, title, source }); lang picks the colours
//   tip     – advice from experience
//   mistake – a very common beginner mistake, so you can avoid it

export const lessons = {
  /* ───────────── Web Foundations ───────────── */
  'how-web-works': {
    minutes: 15,
    intro: [
      'When you type an address like codenest.dev and press Enter, your browser asks a DNS server which computer (IP address) owns that name. It then sends an HTTP request to that computer, called a server.',
      'The server replies with a response: usually an HTML file. The browser reads the HTML, sees it also needs CSS, JavaScript and images, requests those too, and finally paints the page on your screen.',
    ],
    points: [
      'Client = your browser. Server = the computer that sends the files.',
      'HTTP requests have a method (GET, POST…) and a URL; responses have a status code (200 OK, 404 Not Found…).',
      'HTTPS is HTTP with encryption, so nobody in between can read the data.',
    ],
    code: {
      lang: 'bash',
      title: 'Look at a real HTTP response',
      source: `# -I asks only for the response headers
curl -I https://example.com

# HTTP/2 200
# content-type: text/html; charset=UTF-8
# content-length: 1256`,
    },
    tip: 'Open DevTools → Network tab and reload any website. Every row is one request your browser made.',
    mistake: 'Thinking the "internet" and the "web" are the same thing. The web is one service (HTTP) that runs on the internet.',
  },

  'html-basics': {
    minutes: 25,
    intro: [
      'HTML (HyperText Markup Language) describes the structure and meaning of content. It is made of elements: an opening tag, content, and a closing tag.',
      'Elements can have attributes, extra information written inside the opening tag, like the address of a link or the source of an image. Elements nest inside each other to form a tree.',
    ],
    points: [
      'Every page has <!doctype html>, <html>, <head> (info about the page) and <body> (what you see).',
      'Use headings in order: one <h1>, then <h2>, <h3>… Never skip levels just for size.',
      'Some elements are empty and have no closing tag, like <img> and <br>.',
    ],
    code: {
      lang: 'html',
      title: 'index.html',
      source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>My first page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>I am learning <strong>HTML</strong>.</p>
    <a href="https://developer.mozilla.org">Read the docs</a>
    <img src="cat.jpg" alt="A ginger cat asleep on a laptop" />
  </body>
</html>`,
    },
    tip: 'MDN Web Docs (developer.mozilla.org) is the best free reference for every HTML element.',
    mistake: 'Forgetting to close a tag. Browsers try to guess, which makes layouts break in confusing ways.',
  },

  'semantic-html': {
    minutes: 20,
    intro: [
      'Semantic HTML means choosing the element that describes what content is, not how it looks. A <button> is a button; a <nav> holds navigation links.',
      'Screen readers, search engines and keyboard users all rely on this meaning. A <div> styled to look like a button cannot be reached with the Tab key, but a real <button> can — for free.',
    ],
    points: [
      'Page landmarks: <header>, <nav>, <main>, <aside>, <footer>.',
      'Every form input needs a <label> connected with for="…" and id="…".',
      'Use <button> for actions and <a> for navigation to another page.',
    ],
    code: {
      lang: 'html',
      title: 'Landmarks and an accessible form',
      source: `<header>
  <nav aria-label="Main">
    <a href="/">Home</a>
    <a href="/blog">Blog</a>
  </nav>
</header>

<main>
  <form>
    <label for="email">Email address</label>
    <input id="email" type="email" required />
    <button type="submit">Subscribe</button>
  </form>
</main>

<footer>© 2026 My Site</footer>`,
    },
    tip: 'Try using your page with only the keyboard (Tab, Shift+Tab, Enter). If you get stuck, something is not semantic.',
    mistake: 'Using <div onclick="…"> instead of <button>. It looks the same but is invisible to keyboards and screen readers.',
  },

  'css-basics': {
    minutes: 30,
    intro: [
      'CSS (Cascading Style Sheets) controls how HTML looks. A rule has a selector (which elements) and declarations (property: value pairs).',
      'Every element is a rectangular box: content, then padding, then a border, then margin. Understanding this box model solves most spacing puzzles.',
    ],
    points: [
      'Selectors: element (p), class (.card), id (#logo). Prefer classes.',
      'When rules conflict, the more specific selector wins; if equal, the later rule wins (the "cascade").',
      'CSS variables (--brand: #4f46e5) let you reuse values everywhere.',
    ],
    code: {
      lang: 'css',
      title: 'styles.css',
      source: `:root {
  --brand: #4f46e5;
}

/* Make width include padding and border */
* {
  box-sizing: border-box;
}

.card {
  padding: 24px;          /* space inside the border */
  margin-bottom: 16px;    /* space outside the border */
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  color: var(--brand);
}`,
    },
    tip: 'In DevTools, select an element and look at the box model diagram in the Styles panel to see its padding and margin.',
    mistake: 'Using an id for styling. Ids are very specific and hard to override later; use classes instead.',
  },

  'css-layout': {
    minutes: 35,
    intro: [
      'Flexbox lays items out in one direction, a row or a column. It is perfect for navbars, toolbars and centring things.',
      'Grid lays items out in two dimensions, rows and columns at once. It is perfect for card galleries and whole-page layouts.',
    ],
    points: [
      'display: flex on the parent; the children become flex items.',
      'justify-content aligns along the main axis, align-items across it.',
      'repeat(auto-fill, minmax(250px, 1fr)) creates a responsive grid with no media queries.',
    ],
    code: {
      lang: 'css',
      title: 'Centring and a responsive grid',
      source: `/* Centre anything, horizontally and vertically */
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

/* As many 250px+ columns as will fit */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 24px;
}`,
    },
    tip: 'Play Flexbox Froggy and Grid Garden, two free browser games that make these properties stick.',
    mistake: 'Putting display: flex on the child instead of the parent. Flex and grid are always set on the container.',
  },

  /* ───────────── JavaScript Essentials ───────────── */
  'js-variables': {
    minutes: 25,
    intro: [
      'A variable is a labelled box that stores a value. Use const by default, and let only when you need to reassign the value later.',
      'JavaScript values have types: strings (text), numbers, booleans (true/false), null, undefined, arrays (lists) and objects (groups of named values).',
    ],
    points: [
      'const cannot be reassigned; let can. Avoid the old var keyword.',
      'Arrays are ordered lists: items[0] is the first item.',
      'Objects store named properties: user.name or user["name"].',
    ],
    code: {
      lang: 'js',
      title: 'variables.js',
      source: `const name = 'Ada';          // string
let age = 36;                  // number
const isStudent = true;        // boolean

const skills = ['HTML', 'CSS', 'JS'];   // array
const user = { name, age, skills };     // object

age = age + 1;                 // allowed: let
console.log(user.name);        // "Ada"
console.log(skills.length);    // 3
console.log(typeof age);       // "number"`,
    },
    tip: 'Use console.log() constantly while learning. Seeing values is the fastest way to understand code.',
    mistake: 'Expecting const to freeze arrays and objects. const skills = [] can still be changed with skills.push().',
  },

  'js-functions': {
    minutes: 25,
    intro: [
      'A function is a reusable block of code. You give it inputs (parameters), it does some work, and it can give back an output with return.',
      'Arrow functions are a shorter way to write functions and are used everywhere in modern JavaScript, especially with arrays and React.',
    ],
    points: [
      'A function does nothing until you call it: greet("Sam").',
      'return ends the function and sends a value back.',
      'Parameters can have default values: function greet(name = "friend").',
    ],
    code: {
      lang: 'js',
      title: 'functions.js',
      source: `// Function declaration
function greet(name = 'friend') {
  return \`Hello, \${name}!\`;
}

// Arrow function with an implicit return
const square = (n) => n * n;

console.log(greet('Sam'));   // "Hello, Sam!"
console.log(greet());        // "Hello, friend!"
console.log(square(4));      // 16`,
    },
    tip: 'Keep functions small and name them with a verb: calculateTotal, formatDate, fetchUser.',
    mistake: 'Forgetting return. Without it, a function gives back undefined.',
  },

  'js-control': {
    minutes: 30,
    intro: [
      'Conditions let your code make decisions: if something is true, do this; otherwise, do that.',
      'Loops repeat work. For arrays, the methods map, filter and find are clearer than manual loops and are used constantly in React.',
    ],
    points: [
      'Use === (strict equals), not ==, to avoid surprising type conversions.',
      'for...of loops over the items in an array.',
      'map transforms every item; filter keeps some items; both return a new array.',
    ],
    code: {
      lang: 'js',
      title: 'control-flow.js',
      source: `const scores = [42, 88, 67, 95];

for (const score of scores) {
  if (score >= 90) {
    console.log(score, 'excellent');
  } else if (score >= 60) {
    console.log(score, 'pass');
  } else {
    console.log(score, 'try again');
  }
}

const doubled = scores.map((s) => s * 2);       // [84, 176, 134, 190]
const passed = scores.filter((s) => s >= 60);   // [88, 67, 95]`,
    },
    tip: 'Read map/filter out loud: "scores, filtered to those at least 60". It makes them less mysterious.',
    mistake: 'Using = (assignment) inside an if instead of === (comparison).',
  },

  'js-dom': {
    minutes: 30,
    intro: [
      'The DOM (Document Object Model) is the browser\'s live version of your HTML, which JavaScript can read and change.',
      'You find elements with querySelector, change their text or classes, and react to the user with addEventListener.',
    ],
    points: [
      'document.querySelector(".btn") returns the first match; querySelectorAll returns all of them.',
      'Change content with textContent and styling with classList.add / remove / toggle.',
      'addEventListener("click", handler) runs handler on every click.',
    ],
    code: {
      lang: 'js',
      title: 'counter.js',
      source: `const button = document.querySelector('#like');
const label = document.querySelector('#count');
let likes = 0;

button.addEventListener('click', () => {
  likes += 1;
  label.textContent = likes;
  button.classList.toggle('is-liked', likes > 0);
});`,
    },
    tip: 'Load your script with <script src="app.js" defer>, so it runs after the HTML exists.',
    mistake: 'Running querySelector before the element exists. It returns null, and the next line throws an error.',
  },

  'js-async': {
    minutes: 35,
    intro: [
      'Some things take time, like downloading data. JavaScript does not stop and wait; instead these operations return a Promise, a value that will arrive later.',
      'async/await lets you write asynchronous code that reads top to bottom. fetch() requests data from a URL and returns a Promise.',
    ],
    points: [
      'await only works inside an async function (or at the top level of a module).',
      'fetch does not throw on 404 or 500 errors, so check response.ok yourself.',
      'Wrap awaits in try/catch to handle network failures gracefully.',
    ],
    code: {
      lang: 'js',
      title: 'fetch-user.js',
      source: `async function loadUser(id) {
  try {
    const response = await fetch(\`https://jsonplaceholder.typicode.com/users/\${id}\`);
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);

    const user = await response.json();
    console.log(user.name);
  } catch (error) {
    console.error('Could not load user:', error.message);
  }
}

loadUser(1);`,
    },
    tip: 'Always design three states for loaded data: loading, success and error.',
    mistake: 'Forgetting await and getting "Promise {<pending>}" instead of the data.',
  },

  /* ───────────── Developer Tools ───────────── */
  terminal: {
    minutes: 20,
    intro: [
      'The terminal lets you control your computer with text commands. Developers use it to run projects, install tools and use Git.',
      'You are always "in" a folder (the working directory). Commands act on that folder unless you give another path.',
    ],
    points: [
      'pwd shows where you are; ls lists files; cd moves between folders.',
      'cd .. goes up one folder; Tab auto-completes names.',
      'Press the Up arrow to repeat earlier commands, and Ctrl+C to stop a running one.',
    ],
    code: {
      lang: 'bash',
      title: 'Terminal basics',
      source: `pwd                 # where am I?
ls                  # what is here?
mkdir my-project    # make a folder
cd my-project       # go into it
touch index.html    # create an empty file
cd ..               # go back up`,
    },
    tip: 'VS Code has a terminal built in: View → Terminal (Ctrl+`). It opens in your project folder.',
    mistake: 'Running a command in the wrong folder. Check with pwd when something says "file not found".',
  },

  git: {
    minutes: 40,
    intro: [
      'Git is a save system for code. Each commit is a snapshot you can return to, with a message describing what changed.',
      'GitHub stores your Git repository online so you can back it up, share it, and collaborate with others.',
    ],
    points: [
      'The loop: change files → git add → git commit -m "message".',
      'Branches let you try ideas without breaking the main version.',
      'git push sends your commits to GitHub; git pull brings others\' changes down.',
    ],
    code: {
      lang: 'bash',
      title: 'Everyday Git',
      source: `git init                          # start tracking this folder
git status                        # what changed?
git add index.html                # stage a file for the next commit
git commit -m "Add home page"     # save a snapshot

git switch -c dark-mode           # create and move to a new branch
git push -u origin dark-mode      # upload the branch to GitHub`,
    },
    tip: 'Commit small and often, with messages that finish the sentence "This commit will…".',
    mistake: 'Committing secrets like passwords or API keys. Add them to .gitignore before your first commit.',
  },

  npm: {
    minutes: 20,
    intro: [
      'npm is the package manager for JavaScript. Packages are code other people wrote that you can install and use, like React.',
      'package.json lists your project\'s packages (dependencies) and scripts, which are shortcuts for common commands.',
    ],
    points: [
      'npm install downloads everything listed in package.json into node_modules/.',
      'npm install <name> adds a new package; add -D for development-only tools.',
      'npm run dev runs the "dev" script from package.json.',
    ],
    code: {
      lang: 'json',
      title: 'package.json',
      source: `{
  "name": "my-app",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "react": "^19.0.0"
  },
  "devDependencies": {
    "vite": "^8.0.0"
  }
}`,
    },
    tip: 'Never commit node_modules/. It can always be recreated with npm install.',
    mistake: 'Running npm commands outside the folder that contains package.json.',
  },

  devtools: {
    minutes: 25,
    intro: [
      'Every browser has developer tools (F12, or Ctrl+Shift+I). They are your window into what the page is really doing.',
      'The Elements panel shows the live HTML and CSS, the Console shows errors and logs, and the Network panel shows every request.',
    ],
    points: [
      'Red errors in the Console tell you the file and line that failed. Read them first.',
      'Edit CSS live in the Elements panel to experiment without touching your files.',
      'Use the device toolbar (Ctrl+Shift+M) to preview phone sizes.',
    ],
    code: {
      lang: 'js',
      title: 'Debugging helpers',
      source: `console.log('value is', value);   // print anything
console.table(users);              // arrays of objects as a table
console.error('Something broke');  // red message

function calculate(total) {
  debugger;   // pauses here when DevTools is open
  return total * 1.2;
}`,
    },
    tip: 'Most bugs are found by reading the first red error in the Console carefully, word by word.',
    mistake: 'Ignoring the Console and guessing. The error message usually tells you exactly what went wrong.',
  },

  /* ───────────── Frontend with React ───────────── */
  'react-components': {
    minutes: 30,
    intro: [
      'React builds interfaces from components: JavaScript functions that return JSX, a syntax that looks like HTML.',
      'You combine small components into bigger ones, the way LEGO bricks build a model. Each one is easy to understand on its own.',
    ],
    points: [
      'Component names start with a capital letter: <Card />, not <card />.',
      'JSX uses className instead of class, and {curly braces} for JavaScript values.',
      'A component must return one root element (or a <>fragment</>).',
    ],
    code: {
      lang: 'jsx',
      title: 'Welcome.jsx',
      source: `function Avatar() {
  return <img className="avatar" src="/me.png" alt="Profile photo" />;
}

export default function Welcome() {
  const name = 'Ada';
  return (
    <section className="welcome">
      <Avatar />
      <h1>Welcome back, {name}!</h1>
      <p>You have {3 + 2} lessons left today.</p>
    </section>
  );
}`,
    },
    tip: 'If a piece of UI appears twice, or a component grows past about 100 lines, split it into a new component.',
    mistake: 'Writing class="…" in JSX. React needs className="…".',
  },

  'react-props': {
    minutes: 25,
    intro: [
      'Props are how a parent component passes data to a child, like arguments to a function.',
      'Props flow one way, from parent to child. A child must never change its own props; it can only read them.',
    ],
    points: [
      'Pass props like attributes: <Badge label="New" color="green" />.',
      'Destructure them in the parameter list: function Badge({ label, color }).',
      'children is a special prop holding whatever you put between the tags.',
    ],
    code: {
      lang: 'jsx',
      title: 'Card.jsx',
      source: `function Card({ title, level = 'Beginner', children }) {
  return (
    <article className="card">
      <span className="badge">{level}</span>
      <h2>{title}</h2>
      {children}
    </article>
  );
}

// Using it
<Card title="To-do app" level="Beginner">
  <p>Practise DOM events and localStorage.</p>
</Card>`,
    },
    tip: 'Rendering a list? Use array.map() and give each item a stable key, usually its id.',
    mistake: 'Using the array index as key for lists that can be reordered, which causes items to show the wrong data.',
  },

  'react-state': {
    minutes: 35,
    intro: [
      'State is data that changes over time, like a counter, form input or whether a menu is open. When state changes, React re-renders the component.',
      'useState gives you the current value and a setter function. Always update state with the setter, never by changing the variable directly.',
    ],
    points: [
      'const [value, setValue] = useState(initialValue);',
      'Use the function form, setCount(c => c + 1), when the new value depends on the old one.',
      'Never mutate arrays or objects in state; create new ones with spread: [...items, newItem].',
    ],
    code: {
      lang: 'jsx',
      title: 'TodoList.jsx',
      source: `import { useState } from 'react';

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');

  function addTodo(event) {
    event.preventDefault();
    setTodos([...todos, { id: Date.now(), text }]);
    setText('');
  }

  return (
    <form onSubmit={addTodo}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button>Add</button>
      <ul>{todos.map((t) => <li key={t.id}>{t.text}</li>)}</ul>
    </form>
  );
}`,
    },
    tip: 'Ask "can this be calculated from other state?". If yes, do not store it in state; compute it while rendering.',
    mistake: 'Calling todos.push(item). The array changes but React does not notice, so the screen does not update.',
  },

  'react-effects': {
    minutes: 35,
    intro: [
      'useEffect runs code after React renders, to sync with things outside React: fetching data, timers, or browser APIs.',
      'The dependency array controls when the effect re-runs. A cleanup function undoes the effect, such as clearing a timer.',
    ],
    points: [
      '[] means run once after the first render; [userId] means run again when userId changes.',
      'Return a cleanup function to remove listeners and timers.',
      'Track loading and error state alongside the data.',
    ],
    code: {
      lang: 'jsx',
      title: 'UserProfile.jsx',
      source: `import { useEffect, useState } from 'react';

export default function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false; // ignore stale responses if userId changes
    fetch(\`/api/users/\${userId}\`)
      .then((res) => res.json())
      .then((data) => { if (!ignore) setUser(data); })
      .catch((err) => setError(err.message));
    return () => { ignore = true; };
  }, [userId]);

  if (error) return <p>Error: {error}</p>;
  if (!user) return <p>Loading…</p>;
  return <h2>{user.name}</h2>;
}`,
    },
    tip: 'You often do not need an effect. Calculating values and handling clicks do not belong in useEffect.',
    mistake: 'Leaving out the dependency array, which makes the effect run after every render, sometimes in an infinite loop.',
  },

  'react-router': {
    minutes: 25,
    intro: [
      'A single-page app has one HTML file but many "pages". React Router shows a different component for each URL without reloading the page.',
      'You define routes, link between them with <Link>, and read URL parameters with useParams. CodeNest itself works exactly like this!',
    ],
    points: [
      'Wrap the app in <BrowserRouter>, then list <Route path element> inside <Routes>.',
      'Use <Link to="/about">, not <a href>, so the page does not reload.',
      'Dynamic segments like /learn/:topicId are read with useParams().',
    ],
    code: {
      lang: 'jsx',
      title: 'App.jsx',
      source: `import { Routes, Route, Link, useParams } from 'react-router-dom';

function Lesson() {
  const { topicId } = useParams();
  return <h1>Lesson: {topicId}</h1>;
}

export default function App() {
  return (
    <>
      <nav><Link to="/learn/git">Git lesson</Link></nav>
      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        <Route path="/learn/:topicId" element={<Lesson />} />
        <Route path="*" element={<h1>Not found</h1>} />
      </Routes>
    </>
  );
}`,
    },
    tip: 'Use <NavLink> for menus: it adds an "active" class to the link for the current page automatically.',
    mistake: 'Forgetting the catch-all "*" route, so mistyped URLs show a blank page.',
  },

  /* ───────────── Backend with Node.js ───────────── */
  'node-basics': {
    minutes: 25,
    intro: [
      'Node.js runs JavaScript outside the browser, on your computer or a server. That means you can write your backend in the same language as your frontend.',
      'There is no DOM in Node. Instead you get access to files, the network, and the operating system.',
    ],
    points: [
      'Run a file with: node app.js.',
      'Split code into modules with export and import.',
      'process.env holds environment variables such as PORT.',
    ],
    code: {
      lang: 'js',
      title: 'app.js',
      source: `import { readFile } from 'node:fs/promises';

const text = await readFile('notes.txt', 'utf8');
const lines = text.split('\\n').filter(Boolean);

console.log(\`notes.txt has \${lines.length} lines\`);
console.log('Running on Node', process.version);`,
    },
    tip: 'Add "type": "module" to package.json to use modern import/export syntax.',
    mistake: 'Trying to use document or window in Node. They only exist in browsers.',
  },

  express: {
    minutes: 35,
    intro: [
      'Express is a small framework that makes building web servers in Node easy. You define routes: "when someone requests this URL with this method, run this function".',
      'Middleware are functions that run before your routes, for example to read JSON request bodies or log every request.',
    ],
    points: [
      'app.get(path, handler) handles GET requests; handlers receive (req, res).',
      'res.json(data) sends JSON; res.status(404) sets the status code.',
      'app.use(express.json()) reads JSON bodies into req.body.',
    ],
    code: {
      lang: 'js',
      title: 'server.js',
      source: `import express from 'express';

const app = express();
app.use(express.json());

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from the server!' });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});`,
    },
    tip: 'Use node --watch server.js during development to restart the server on every save.',
    mistake: 'Forgetting to send a response. The browser then waits forever for a reply that never comes.',
  },

  'rest-apis': {
    minutes: 35,
    intro: [
      'A REST API organises data into resources (like /notes) and uses HTTP methods as verbs: GET reads, POST creates, PUT/PATCH updates and DELETE removes.',
      'Responses use status codes so the client knows what happened: 200 OK, 201 Created, 400 Bad Request, 404 Not Found, 500 Server Error.',
    ],
    points: [
      'Use plural nouns for URLs: /notes and /notes/42, not /getNote.',
      'Validate input and answer with 400 if it is wrong.',
      'Be consistent: always return JSON, with the same shape for errors.',
    ],
    code: {
      lang: 'js',
      title: 'notes routes',
      source: `const notes = [];

app.get('/api/notes', (req, res) => res.json(notes));

app.post('/api/notes', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });

  const note = { id: notes.length + 1, text };
  notes.push(note);
  res.status(201).json(note);
});

app.delete('/api/notes/:id', (req, res) => {
  const index = notes.findIndex((n) => n.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  notes.splice(index, 1);
  res.status(204).end();
});`,
    },
    tip: 'Test your API with a tool like Thunder Client (VS Code) or curl before connecting a frontend.',
    mistake: 'Returning 200 OK with an error message inside. Use the right status code.',
  },

  auth: {
    minutes: 40,
    intro: [
      'Authentication answers "who are you?". When a user signs up, you never store their password; you store a hash, a one-way scrambled version.',
      'On login, you hash the attempt and compare. If it matches, you give the browser a session cookie or a token that proves who they are on later requests.',
    ],
    points: [
      'Hash passwords with a slow algorithm like bcrypt or argon2, never plain SHA or MD5.',
      'Send cookies with httpOnly, secure and sameSite flags.',
      'Authentication is who you are; authorisation is what you are allowed to do.',
    ],
    code: {
      lang: 'js',
      title: 'Hashing a password',
      source: `import bcrypt from 'bcrypt';

// Sign up: store only the hash
const hash = await bcrypt.hash(plainPassword, 12);
await db.users.insert({ email, passwordHash: hash });

// Log in: compare the attempt with the stored hash
const user = await db.users.findByEmail(email);
const ok = user && (await bcrypt.compare(attempt, user.passwordHash));
if (!ok) return res.status(401).json({ error: 'Invalid email or password' });`,
    },
    tip: 'For real projects, consider a proven auth library or service instead of writing everything yourself.',
    mistake: 'Telling users "email not found" versus "wrong password". That reveals which emails have accounts.',
  },

  /* ───────────── Databases ───────────── */
  'db-concepts': {
    minutes: 20,
    intro: [
      'A database stores data permanently and lets you search it quickly. Without one, everything in your server\'s memory disappears when it restarts.',
      'Relational (SQL) databases store data in tables with rows and columns, linked by ids. Document (NoSQL) databases store flexible JSON-like documents.',
    ],
    points: [
      'SQL examples: PostgreSQL, SQLite, MySQL. Document example: MongoDB.',
      'Each row has a primary key (id); a foreign key points at a row in another table.',
      'For most beginner apps, a relational database such as PostgreSQL or SQLite is a great default.',
    ],
    code: {
      lang: 'sql',
      title: 'Two related tables',
      source: `CREATE TABLE users (
  id    SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL
);

CREATE TABLE notes (
  id      SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),  -- foreign key
  text    TEXT NOT NULL,
  created TIMESTAMP DEFAULT NOW()
);`,
    },
    tip: 'Sketch your tables on paper first: what are the "things", and how do they relate?',
    mistake: 'Storing lists inside a single text column ("a,b,c") instead of using a separate related table.',
  },

  sql: {
    minutes: 40,
    intro: [
      'SQL (Structured Query Language) is how you talk to relational databases. Four statements cover most work: SELECT, INSERT, UPDATE and DELETE.',
      'JOIN combines rows from related tables, such as each note together with the email of the user who wrote it.',
    ],
    points: [
      'SELECT columns FROM table WHERE condition ORDER BY column;',
      'Always include WHERE with UPDATE and DELETE, or you change every row!',
      'JOIN ... ON matches rows using the foreign key.',
    ],
    code: {
      lang: 'sql',
      title: 'Everyday queries',
      source: `INSERT INTO notes (user_id, text) VALUES (1, 'Learn SQL');

SELECT id, text FROM notes
WHERE user_id = 1
ORDER BY created DESC
LIMIT 10;

UPDATE notes SET text = 'Learn SQL joins' WHERE id = 7;

SELECT notes.text, users.email
FROM notes
JOIN users ON users.id = notes.user_id;`,
    },
    tip: 'Practise on SQLite with a GUI like DB Browser for SQLite; there is nothing to install on a server.',
    mistake: 'Running DELETE FROM notes; without a WHERE clause. That deletes every note.',
  },

  orm: {
    minutes: 35,
    intro: [
      'Your Express server talks to the database through a driver library. You send SQL with placeholders, and the library safely inserts the values.',
      'Placeholders prevent SQL injection, an attack where a user types SQL into a form field to trick your database.',
    ],
    points: [
      'Never build SQL by joining strings with user input.',
      'Use placeholders ($1, $2 or ?) and pass values separately.',
      'Query builders and ORMs (such as Drizzle or Prisma) add helpful types and structure.',
    ],
    code: {
      lang: 'js',
      title: 'Querying PostgreSQL from Express',
      source: `import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

app.get('/api/notes', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, text FROM notes WHERE user_id = $1 ORDER BY created DESC',
    [req.user.id],   // values are passed separately, so it is safe
  );
  res.json(rows);
});`,
    },
    tip: 'Keep all database code in one folder (for example src/db/) so routes stay short and readable.',
    mistake: 'Writing `WHERE id = ${req.params.id}` straight into SQL. That is a SQL-injection hole.',
  },

  /* ───────────── Ship It ───────────── */
  'env-vars': {
    minutes: 15,
    intro: [
      'Environment variables are settings that live outside your code: database passwords, API keys, the port number. They change between your laptop and the live server.',
      'Locally you keep them in a .env file that is never committed to Git. On the hosting platform you type them into a settings page.',
    ],
    points: [
      'Read them with process.env.NAME in Node.',
      'Add .env to .gitignore before your first commit.',
      'In Vite, only variables starting with VITE_ reach the browser, and those are public!',
    ],
    code: {
      lang: 'bash',
      title: '.env (never commit this file)',
      source: `PORT=3000
DATABASE_URL=postgres://user:secret@localhost:5432/codenest
SESSION_SECRET=change-me-to-a-long-random-string

# Public value, visible in the browser:
VITE_API_URL=http://localhost:3000`,
    },
    tip: 'Commit a .env.example with the variable names but fake values, so others know what to set.',
    mistake: 'Putting a secret API key in frontend code. Anything sent to the browser can be read by anyone.',
  },

  deploy: {
    minutes: 40,
    intro: [
      'Deploying means putting your app on a computer that is always online. The frontend is built into static files; the backend runs as a Node process.',
      'Modern platforms deploy automatically every time you push to GitHub, and give you a public URL with HTTPS.',
    ],
    points: [
      'npm run build creates an optimised dist/ folder for the frontend.',
      'Static frontends can go on Netlify, Vercel or GitHub Pages; Node backends on Render, Railway or Fly.io.',
      'Set environment variables on the platform, not in your code.',
    ],
    code: {
      lang: 'bash',
      title: 'Build and preview before deploying',
      source: `cd client
npm run build      # creates client/dist/
npm run preview    # test the production build locally

cd ../server
NODE_ENV=production node server.js`,
    },
    tip: 'Deploy early, even a "Hello world". Fixing deployment issues is much easier on a tiny app.',
    mistake: 'Hard-coding http://localhost:3000 in the frontend, which then breaks once it is online.',
  },

  portfolio: {
    minutes: 20,
    intro: [
      'A portfolio shows what you can build. Three polished projects with live links beat ten unfinished ones.',
      'Each project should have a clear README: what it does, screenshots, the tech used, and what you learned or would improve.',
    ],
    points: [
      'Pin your best repositories on your GitHub profile.',
      'Write about problems you solved; it shows how you think.',
      'Keep learning in public: share small wins and progress.',
    ],
    code: {
      lang: 'markdown',
      title: 'README.md template',
      source: `# Recipe Finder

Search thousands of recipes and filter by diet.

**Live demo:** https://recipes.example.com

## Built with
React · React Router · Express · PostgreSQL

## What I learned
- Debouncing search input
- Caching API responses on the server

## Next steps
- Add user accounts and favourites`,
    },
    tip: 'Ask a friend to use your project without help, and watch where they get confused.',
    mistake: 'Waiting until you "know enough" to start building. You learn the most by building.',
  },
};
