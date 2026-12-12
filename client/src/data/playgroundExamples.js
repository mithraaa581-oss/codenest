// PLAYGROUND STARTER EXAMPLES
// mode 'js' runs JavaScript and shows console output.
// mode 'web' builds a small web page from HTML, CSS and JavaScript and shows it live.

export const playgroundExamples = [
  {
    id: 'hello',
    title: 'Hello, CodeNest',
    mode: 'js',
    js: `// Press Run (or Ctrl + Enter) to see the output below.
const name = "learner";
console.log(\`Hello, \${name}! Welcome to the playground.\`);

const scores = [72, 95, 54, 88];
const best = Math.max(...scores);
console.log("Best score:", best);`,
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz (classic interview question)',
    mode: 'js',
    js: `// Print 1 to 15, but "Fizz" for multiples of 3,
// "Buzz" for multiples of 5 and "FizzBuzz" for both.
for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
  },
  {
    id: 'objects',
    title: 'Arrays of objects',
    mode: 'js',
    js: `const students = [
  { name: "Ravi", score: 88 },
  { name: "Priya", score: 95 },
  { name: "Arun", score: 54 },
];

const passed = students.filter((s) => s.score >= 60).map((s) => s.name);
console.log("Passed:", passed);

const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log("Average:", average.toFixed(1));`,
  },
  {
    id: 'async',
    title: 'Async & await',
    mode: 'js',
    js: `// await works at the top level here.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

console.log("Making tea...");
await wait(500);
console.log("Tea is ready ☕");`,
  },
  {
    id: 'counter',
    title: 'Click counter web page',
    mode: 'web',
    html: `<main>
  <h1>Click counter</h1>
  <p>You clicked <strong id="count">0</strong> times.</p>
  <button id="btn">Click me</button>
</main>`,
    css: `body {
  font-family: system-ui, sans-serif;
  display: grid;
  place-items: center;
  min-height: 90vh;
  background: linear-gradient(135deg, #eef0ff, #fdf2f8);
}
main { text-align: center; }
button {
  padding: 12px 24px;
  font-size: 1rem;
  color: white;
  background: #4f46e5;
  border: 0;
  border-radius: 10px;
  cursor: pointer;
}`,
    webJs: `let count = 0;
const btn = document.querySelector("#btn");
const out = document.querySelector("#count");

btn.addEventListener("click", () => {
  count++;
  out.textContent = count;
});`,
  },
  {
    id: 'card',
    title: 'Profile card (CSS practice)',
    mode: 'web',
    html: `<article class="card">
  <div class="avatar">A</div>
  <h2>Asha</h2>
  <p>Learning full-stack on CodeNest 🚀</p>
</article>`,
    css: `body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 90vh; background: #0f1530; }
.card {
  width: 240px;
  padding: 24px;
  text-align: center;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}
.avatar {
  width: 72px; height: 72px; margin: 0 auto;
  display: grid; place-items: center;
  font-size: 2rem; color: white;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5, #db2777);
}`,
    webJs: '',
  },
];
