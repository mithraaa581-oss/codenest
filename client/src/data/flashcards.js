// FLASHCARD DECKS
// Quick revision: the front asks, the back answers. Learners mark each card
// "I know it" or "Still learning", and the cards they know are saved (hooks/useFlashcards.js).
// Card ids only need to be unique inside their deck; progress is saved as "deckId:cardId".

export const decks = [
  {
    id: 'web',
    title: 'HTML & CSS',
    emoji: '🎨',
    color: '#c2410c',
    cards: [
      { id: 'html', front: 'What does HTML describe?', back: 'The structure and meaning of content: headings, paragraphs, links, images.' },
      { id: 'alt', front: 'Why does <img> need an alt attribute?', back: 'It describes the image for screen readers and shows if the image fails to load.' },
      { id: 'main', front: 'Which element wraps the main content of a page?', back: '<main> (only one per page).' },
      { id: 'box', front: 'Name the box model layers from inside out.', back: 'Content → padding → border → margin.' },
      { id: 'flex', front: 'Which declaration makes a flex container?', back: 'display: flex;' },
      { id: 'class', front: 'How do you select class="card" in CSS?', back: '.card { … } (a dot, then the class name).' },
      { id: 'grid', front: 'What does grid-template-columns: 1fr 1fr do?', back: 'Makes two equal-width columns. fr = a fraction of the free space.' },
      { id: 'var', front: 'How do you create and use a CSS variable?', back: 'Create: --brand: #4f46e5;  Use: color: var(--brand);' },
    ],
  },
  {
    id: 'javascript',
    title: 'JavaScript',
    emoji: '⚡',
    color: '#ca8a04',
    cards: [
      { id: 'const', front: 'const vs let?', back: 'const cannot be reassigned; let can. Prefer const, use let when the value changes.' },
      { id: 'strict', front: 'Why use === instead of ==?', back: '=== compares value AND type without converting. == converts types and can surprise you.' },
      { id: 'map', front: 'What does array.map() return?', back: 'A NEW array with the function applied to every item.' },
      { id: 'filter', front: 'What does array.filter() return?', back: 'A NEW array with only the items for which the function returned true.' },
      { id: 'arrow', front: 'Write an arrow function that doubles n.', back: 'const double = (n) => n * 2;' },
      { id: 'template', front: 'How do you put a variable inside a string?', back: 'Template literal with backticks: `Hi ${name}`' },
      { id: 'dom', front: 'How do you find the first element with class "btn"?', back: "document.querySelector('.btn')" },
      { id: 'await', front: 'What does await do?', back: 'Pauses an async function until a Promise finishes, then gives you its result.' },
    ],
  },
  {
    id: 'python',
    title: 'Python',
    emoji: '🐍',
    color: '#3776ab',
    cards: [
      { id: 'print', front: 'How do you print in Python?', back: 'print("Hello")' },
      { id: 'indent', front: 'How does Python group lines into a block?', back: 'With indentation (4 spaces), not curly braces.' },
      { id: 'fstring', front: 'Write an f-string that shows a variable name.', back: 'f"Hello {name}"' },
      { id: 'range', front: 'What numbers does range(1, 4) give?', back: '1, 2, 3 (the end is not included).' },
      { id: 'list', front: 'How do you add "x" to the end of list items?', back: 'items.append("x")' },
      { id: 'dict', front: 'What is a dictionary?', back: 'Key–value pairs: {"name": "Ravi", "score": 88}. Read with d["name"].' },
      { id: 'def', front: 'Which keyword defines a function?', back: 'def, e.g. def greet(name): …' },
      { id: 'floor', front: 'What is 7 // 2 in Python?', back: '3 (floor division drops the decimal). 7 / 2 is 3.5.' },
    ],
  },
  {
    id: 'java',
    title: 'Java',
    emoji: '☕',
    color: '#c2410c',
    cards: [
      { id: 'main', front: 'Where does a Java program start?', back: 'public static void main(String[] args)' },
      { id: 'print', front: 'How do you print a line in Java?', back: 'System.out.println("Hi");' },
      { id: 'string', front: 'How do you compare two Strings?', back: 'a.equals(b), not a == b.' },
      { id: 'static', front: 'What does "statically typed" mean?', back: 'Every variable has a fixed type that is checked before the program runs.' },
      { id: 'arraylist', front: 'Array vs ArrayList?', back: 'An array has a fixed size; an ArrayList can grow and shrink.' },
      { id: 'class', front: 'What is a class?', back: 'A blueprint for objects: it defines their fields (data) and methods (behaviour).' },
    ],
  },
  {
    id: 'cpp',
    title: 'C++',
    emoji: '🚀',
    color: '#0369a1',
    cards: [
      { id: 'cout', front: 'Print "Hi" and end the line in C++.', back: 'cout << "Hi" << endl;' },
      { id: 'cin', front: 'Read a number into n.', back: 'cin >> n;' },
      { id: 'iostream', front: 'Which header gives you cout and cin?', back: '#include <iostream>' },
      { id: 'vector', front: 'Add 5 to the end of vector v.', back: 'v.push_back(5);' },
      { id: 'return0', front: 'What does return 0 in main() mean?', back: 'The program finished successfully.' },
      { id: 'mod', front: 'How do you check if n is even?', back: 'n % 2 == 0' },
    ],
  },
  {
    id: 'git',
    title: 'Git & terminal',
    emoji: '🌿',
    color: '#0f766e',
    cards: [
      { id: 'init', front: 'Start tracking a folder with Git.', back: 'git init' },
      { id: 'status', front: 'See what has changed.', back: 'git status' },
      { id: 'commit', front: 'Save a snapshot with a message.', back: 'git add . then git commit -m "message"' },
      { id: 'branch', front: 'Create and switch to a new branch.', back: 'git switch -c my-branch' },
      { id: 'push', front: 'Send your commits to GitHub.', back: 'git push' },
      { id: 'cd', front: 'Move into a folder in the terminal.', back: 'cd folder-name (cd .. goes up one level).' },
    ],
  },
  {
    id: 'react',
    title: 'React & Node',
    emoji: '⚛️',
    color: '#7c3aed',
    cards: [
      { id: 'component', front: 'What is a React component?', back: 'A function that returns JSX: the UI for one piece of the page.' },
      { id: 'props', front: 'What are props?', back: 'Inputs passed into a component, like attributes: <Card title="Hi" />' },
      { id: 'state', front: 'How do you add state to a component?', back: 'const [count, setCount] = useState(0);' },
      { id: 'key', front: 'Why does a list need key?', back: 'So React can tell items apart and update only what changed.' },
      { id: 'express', front: 'Create a GET route in Express.', back: "app.get('/api/hello', (req, res) => res.json({ hi: true }));" },
      { id: 'select', front: 'SQL: read every row from users.', back: 'SELECT * FROM users;' },
    ],
  },
];

export const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
