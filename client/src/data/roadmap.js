// ROADMAP DATA
// The learning path is plain data: an array of stages, each with a list of topics.
// Components read this array and render it, so adding a topic here adds it to the site.
// Every topic needs a unique `id` because progress is saved by id in the browser.

export const roadmap = [
  {
    id: 'foundations',
    color: '#c2410c', // each stage has its own colour
    title: 'Web Foundations',
    icon: 'Globe',
    summary: 'How the web works, and the two languages every page is built from.',
    weeks: 3,
    topics: [
      { id: 'how-web-works', title: 'How the web works', detail: 'Browsers, servers, URLs and what happens when you press Enter.' },
      { id: 'html-basics', title: 'HTML structure', detail: 'Elements, attributes, headings, links, images and lists.' },
      { id: 'semantic-html', title: 'Semantic & accessible HTML', detail: 'Using <header>, <main>, <nav> and labels so everyone can use your page.' },
      { id: 'css-basics', title: 'CSS fundamentals', detail: 'Selectors, the box model, colours and typography.' },
      { id: 'css-layout', title: 'Flexbox & Grid', detail: 'Placing things side by side and building responsive layouts.' },
    ],
  },
  {
    id: 'javascript',
    color: '#a16207', // each stage has its own colour
    title: 'JavaScript Essentials',
    icon: 'Code',
    summary: 'Make pages interactive with the programming language of the browser.',
    weeks: 5,
    topics: [
      { id: 'js-variables', title: 'Variables & types', detail: 'let, const, strings, numbers, booleans, arrays and objects.' },
      { id: 'js-functions', title: 'Functions', detail: 'Parameters, return values and arrow functions.' },
      { id: 'js-control', title: 'Conditions & loops', detail: 'if/else, for, for...of and array methods like map and filter.' },
      { id: 'js-dom', title: 'The DOM & events', detail: 'Finding elements, changing them and responding to clicks.' },
      { id: 'js-async', title: 'Async & fetch', detail: 'Promises, async/await and loading data from an API.' },
    ],
  },
  {
    id: 'tools',
    color: '#0f766e', // each stage has its own colour
    title: 'Developer Tools',
    icon: 'Terminal',
    summary: 'The everyday tools professional developers rely on.',
    weeks: 2,
    topics: [
      { id: 'terminal', title: 'The terminal', detail: 'Moving between folders and running commands.' },
      { id: 'git', title: 'Git & GitHub', detail: 'Commits, branches and pushing your code online.' },
      { id: 'npm', title: 'npm & packages', detail: 'Installing libraries and running scripts from package.json.' },
      { id: 'devtools', title: 'Browser DevTools', detail: 'Inspecting elements, reading the console and debugging.' },
    ],
  },
  {
    id: 'frontend',
    color: '#0369a1', // each stage has its own colour
    title: 'Frontend with React',
    icon: 'Layers',
    summary: 'Build user interfaces from small, reusable components.',
    weeks: 5,
    topics: [
      { id: 'react-components', title: 'Components & JSX', detail: 'Writing UI as functions that return markup.' },
      { id: 'react-props', title: 'Props', detail: 'Passing data from a parent component to a child.' },
      { id: 'react-state', title: 'State & events', detail: 'useState and updating the screen when data changes.' },
      { id: 'react-effects', title: 'Effects & data fetching', detail: 'useEffect, loading states and error handling.' },
      { id: 'react-router', title: 'Routing', detail: 'Multiple pages in a single-page app with React Router.' },
    ],
  },
  {
    id: 'backend',
    color: '#15803d', // each stage has its own colour
    title: 'Backend with Node.js',
    icon: 'Server',
    summary: 'Write the server that your frontend talks to.',
    weeks: 4,
    topics: [
      { id: 'node-basics', title: 'Node.js basics', detail: 'Running JavaScript outside the browser and using modules.' },
      { id: 'express', title: 'Express servers', detail: 'Routes, requests, responses and middleware.' },
      { id: 'rest-apis', title: 'REST APIs', detail: 'Designing endpoints with GET, POST, PUT and DELETE.' },
      { id: 'auth', title: 'Authentication', detail: 'Passwords, hashing, sessions and tokens.' },
    ],
  },
  {
    id: 'databases',
    color: '#7c3aed', // each stage has its own colour
    title: 'Databases',
    icon: 'Database',
    summary: 'Store data so it is still there tomorrow.',
    weeks: 3,
    topics: [
      { id: 'db-concepts', title: 'Database concepts', detail: 'Tables vs documents, and when to use each.' },
      { id: 'sql', title: 'SQL basics', detail: 'SELECT, INSERT, UPDATE, DELETE and joins.' },
      { id: 'orm', title: 'Connecting from Node', detail: 'Querying a database from your Express app.' },
    ],
  },
  {
    id: 'shipping',
    color: '#be185d', // each stage has its own colour
    title: 'Ship It',
    icon: 'Rocket',
    summary: 'Put a full-stack app on the internet for others to use.',
    weeks: 2,
    topics: [
      { id: 'env-vars', title: 'Environment variables', detail: 'Keeping secrets and settings out of your code.' },
      { id: 'deploy', title: 'Deploying', detail: 'Hosting your frontend and backend online.' },
      { id: 'portfolio', title: 'Portfolio & next steps', detail: 'Presenting your projects and continuing to grow.' },
    ],
  },
];

// Handy total used for the overall progress bar.
export const totalTopics = roadmap.reduce((sum, stage) => sum + stage.topics.length, 0);

// Every topic in order, each one knowing which stage it belongs to.
// Used for the lesson pages (previous / next links) and the "next up" suggestion.
export const allTopics = roadmap.flatMap((stage) =>
  stage.topics.map((topic) => ({ ...topic, stage })),
);

export const findTopic = (topicId) => allTopics.find((t) => t.id === topicId);
