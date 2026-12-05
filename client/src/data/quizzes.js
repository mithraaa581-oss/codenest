// PRACTICE QUIZZES
// Each quiz has questions; `answer` is the index (starting at 0) of the correct option.
// `explanation` is shown after answering, so learners understand *why*, not just *what*.

export const quizzes = [
  {
    id: 'html',
    color: '#c2410c',
    description: 'Elements, attributes and accessible structure.',
    title: 'HTML Basics',
    level: 'Beginner',
    questions: [
      {
        question: 'Which element should wrap the main content of a page?',
        options: ['<div>', '<main>', '<section>', '<body>'],
        answer: 1,
        explanation: '<main> tells browsers and screen readers where the primary content is. There should be only one per page.',
      },
      {
        question: 'What does the alt attribute on an <img> do?',
        options: ['Sets the image size', 'Adds a tooltip', 'Describes the image for people who cannot see it', 'Links the image to another page'],
        answer: 2,
        explanation: 'Screen readers read alt text aloud, and it appears if the image fails to load.',
      },
      {
        question: 'Which tag creates a link?',
        options: ['<link>', '<a>', '<href>', '<url>'],
        answer: 1,
        explanation: '<a href="..."> is an anchor (link). The <link> tag connects files like stylesheets in the <head>.',
      },
    ],
  },
  {
    id: 'css',
    color: '#0369a1',
    description: 'The box model, Flexbox and sizing.',
    title: 'CSS Layout',
    level: 'Beginner',
    questions: [
      {
        question: 'Which property turns an element into a flex container?',
        options: ['flex: 1', 'display: flex', 'position: flex', 'layout: flex'],
        answer: 1,
        explanation: 'display: flex makes the element a flex container, and its direct children become flex items.',
      },
      {
        question: 'In the box model, what sits between the content and the border?',
        options: ['Margin', 'Outline', 'Padding', 'Gap'],
        answer: 2,
        explanation: 'From inside out: content → padding → border → margin.',
      },
      {
        question: 'What does box-sizing: border-box change?',
        options: ['Width includes padding and border', 'Adds a border to every box', 'Removes margins', 'Makes boxes square'],
        answer: 0,
        explanation: 'With border-box, a 200px-wide element stays 200px even after you add padding and a border.',
      },
    ],
  },
  {
    id: 'javascript',
    color: '#a16207',
    description: 'Variables, arrays, types and async code.',
    title: 'JavaScript Fundamentals',
    level: 'Beginner',
    questions: [
      {
        question: 'Which keyword declares a variable that cannot be reassigned?',
        options: ['var', 'let', 'const', 'static'],
        answer: 2,
        explanation: 'const prevents reassignment. Note: the contents of a const array or object can still change.',
      },
      {
        question: 'What does [1, 2, 3].map(n => n * 2) return?',
        options: ['[1, 2, 3]', '[2, 4, 6]', '6', '12'],
        answer: 1,
        explanation: 'map creates a new array by running the function on every item.',
      },
      {
        question: 'What is the result of 2 + "2" in JavaScript?',
        options: ['4', '"22"', 'NaN', 'An error'],
        answer: 1,
        explanation: 'When one side is a string, + joins (concatenates) them, so the number 2 becomes "2".',
      },
      {
        question: 'Which keyword pauses an async function until a promise finishes?',
        options: ['wait', 'then', 'await', 'yield'],
        answer: 2,
        explanation: 'await can only be used inside an async function and gives you the promise\'s result.',
      },
    ],
  },
  {
    id: 'react',
    color: '#0f766e',
    description: 'Props, state and rendering lists.',
    title: 'React Concepts',
    level: 'Intermediate',
    questions: [
      {
        question: 'How does a parent component pass data to a child?',
        options: ['State', 'Props', 'Context only', 'Global variables'],
        answer: 1,
        explanation: 'Props are like function arguments for components: <Card title="Hi" />.',
      },
      {
        question: 'What does useState return?',
        options: ['Only the value', 'Only a setter', 'The current value and a function to update it', 'A promise'],
        answer: 2,
        explanation: 'const [count, setCount] = useState(0) — calling setCount re-renders the component.',
      },
      {
        question: 'Why does React need a key prop on list items?',
        options: ['For styling', 'To identify items between renders', 'For accessibility', 'It is optional and unused'],
        answer: 1,
        explanation: 'Keys let React track which item is which when the list changes, so it updates the right element.',
      },
    ],
  },
  {
    id: 'git',
    title: 'Git & the Terminal',
    level: 'Beginner',
    color: '#be185d',
    description: 'Commits, branches and everyday commands.',
    questions: [
      {
        question: 'Which command shows which files have changed since the last commit?',
        options: ['git log', 'git status', 'git diff --stat', 'git show'],
        answer: 1,
        explanation: 'git status lists modified, staged and untracked files. It is the command you will type most often.',
      },
      {
        question: 'What does git add do?',
        options: ['Uploads files to GitHub', 'Creates a new branch', 'Stages changes for the next commit', 'Deletes a file'],
        answer: 2,
        explanation: 'git add puts changes in the "staging area"; git commit then saves exactly what is staged.',
      },
      {
        question: 'Which terminal command moves you up one folder?',
        options: ['cd ..', 'cd /', 'ls ..', 'up'],
        answer: 0,
        explanation: '.. always means "the parent folder". cd / would jump all the way to the root.',
      },
      {
        question: 'Where should secrets like API keys go?',
        options: ['In a committed config.js', 'In the README', 'In a .env file listed in .gitignore', 'In a code comment'],
        answer: 2,
        explanation: 'Anything committed can be read by anyone with access to the repo, forever (it stays in the history).',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Node, Express & APIs',
    level: 'Intermediate',
    color: '#15803d',
    description: 'Servers, routes and HTTP status codes.',
    questions: [
      {
        question: 'Which HTTP method should create a new resource?',
        options: ['GET', 'POST', 'DELETE', 'HEAD'],
        answer: 1,
        explanation: 'POST creates. GET reads, PUT/PATCH update and DELETE removes.',
      },
      {
        question: 'What status code means "Not Found"?',
        options: ['200', '301', '404', '500'],
        answer: 2,
        explanation: '2xx = success, 3xx = redirect, 4xx = the client made a mistake, 5xx = the server failed.',
      },
      {
        question: 'What does app.use(express.json()) do?',
        options: ['Sends JSON to the browser', 'Parses JSON request bodies into req.body', 'Validates JSON files', 'Starts the server'],
        answer: 1,
        explanation: 'It is middleware: it runs before your routes and turns the raw JSON text of a request into an object.',
      },
      {
        question: 'How should passwords be stored?',
        options: ['Plain text', 'Encrypted with a key in the code', 'As a slow one-way hash such as bcrypt', 'Base64 encoded'],
        answer: 2,
        explanation: 'A hash cannot be reversed. On login you hash the attempt and compare the two hashes.',
      },
    ],
  },
  {
    id: 'sql',
    title: 'SQL & Databases',
    level: 'Intermediate',
    color: '#7c3aed',
    description: 'Queries, keys and staying safe.',
    questions: [
      {
        question: 'Which statement reads rows from a table?',
        options: ['GET', 'READ', 'SELECT', 'FETCH'],
        answer: 2,
        explanation: 'SELECT columns FROM table WHERE condition; is the most common SQL statement.',
      },
      {
        question: 'What is a foreign key?',
        options: ['A key from another database', 'A column that points to a row in another table', 'An encrypted password', 'The first column in a table'],
        answer: 1,
        explanation: 'For example notes.user_id points at users.id, linking each note to its author.',
      },
      {
        question: 'What happens with DELETE FROM notes; (no WHERE)?',
        options: ['Nothing', 'An error', 'Only the last row is deleted', 'Every row is deleted'],
        answer: 3,
        explanation: 'Without WHERE, the statement applies to every row. Always double-check UPDATE and DELETE.',
      },
      {
        question: 'How do you prevent SQL injection?',
        options: ['Use placeholders and pass values separately', 'Use uppercase keywords', 'Hide the database URL', 'Use a longer password'],
        answer: 0,
        explanation: 'Placeholders like $1 make the database treat user input as data, never as SQL code.',
      },
    ],
  },
];
