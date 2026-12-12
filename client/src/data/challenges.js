// DAILY CHALLENGES
// One small "predict the output" or "spot the idea" question per day.
// Everyone sees the same challenge on the same day: the day number picks one from this list,
// so after the last one it starts again from the first. Add more to make the cycle longer.
//
//   lang – colours the code (see utils/highlight.js); code is optional

export const challenges = [
  { id: 'js-add-string', lang: 'js', question: 'What does this print?', code: 'console.log(1 + "2" + 3);', options: ['6', '"123"', '123', 'NaN'], answer: 2, explanation: '1 + "2" becomes the string "12" (a number plus a string joins them), then "12" + 3 is "123". console.log shows strings without quotes.' },
  { id: 'py-slice', lang: 'python', question: 'What does this print?', code: 'word = "CodeNest"\nprint(word[0:4])', options: ['Code', 'CodeN', 'Nest', 'odeN'], answer: 0, explanation: 'Slicing [0:4] takes positions 0, 1, 2 and 3. The end position is not included.' },
  { id: 'html-semantic', lang: 'html', question: 'Which tag is best for a button that submits a form?', options: ['<div class="btn">', '<a href="#">', '<button type="submit">', '<span onclick>'], answer: 2, explanation: 'A real <button> works with the keyboard and screen readers for free.' },
  { id: 'js-const-array', lang: 'js', question: 'Does this code throw an error?', code: 'const list = [1, 2];\nlist.push(3);\nconsole.log(list.length);', options: ['Yes, list is const', 'No, it prints 3', 'No, it prints 2', 'Yes, push is not allowed'], answer: 1, explanation: 'const stops you reassigning the variable, but you can still change the array\'s contents.' },
  { id: 'css-specificity', lang: 'css', question: 'Which rule wins for <p id="intro" class="lead">?', code: '#intro { color: red; }\n.lead { color: blue; }\np { color: green; }', options: ['red', 'blue', 'green', 'The last one'], answer: 0, explanation: 'An id selector is more specific than a class, which is more specific than an element.' },
  { id: 'py-loop', lang: 'python', question: 'How many times does "hi" print?', code: 'for i in range(2, 8, 2):\n    print("hi")', options: ['3', '4', '6', '8'], answer: 0, explanation: 'range(2, 8, 2) gives 2, 4, 6. Three numbers, so three prints.' },
  { id: 'java-int-div', lang: 'java', question: 'What does this print?', code: 'int a = 7;\nint b = 2;\nSystem.out.println(a / b);', options: ['3.5', '3', '4', '3.0'], answer: 1, explanation: 'Dividing two ints gives an int: the decimal part is dropped.' },
  { id: 'js-map', lang: 'js', question: 'What does this print?', code: 'const r = [1, 2, 3].map(n => n * n);\nconsole.log(r);', options: ['[1, 2, 3]', '[1, 4, 9]', '14', '[2, 4, 6]'], answer: 1, explanation: 'map squares each item and returns a new array.' },
  { id: 'cpp-increment', lang: 'cpp', question: 'What is printed?', code: 'int x = 5;\ncout << x++ << " " << x;', options: ['5 6', '6 6', '5 5', '6 5'], answer: 0, explanation: 'x++ gives the old value (5) and then adds 1, so the next read of x is 6.' },
  { id: 'git-commit', lang: 'bash', question: 'Which command saves a snapshot of your staged changes?', options: ['git push', 'git save', 'git commit -m "msg"', 'git status'], answer: 2, explanation: 'git commit records staged changes; git push sends commits to GitHub.' },
  { id: 'js-truthy', lang: 'js', question: 'Which value is "falsy" in JavaScript?', options: ['"0"', '[]', '0', '"false"'], answer: 2, explanation: 'The number 0 is falsy. Non-empty strings (even "0" and "false") and empty arrays are truthy.' },
  { id: 'py-list-len', lang: 'python', question: 'What does this print?', code: 'nums = [3, 1, 2]\nnums.append(5)\nprint(len(nums), max(nums))', options: ['3 3', '4 5', '4 3', '5 4'], answer: 1, explanation: 'After append the list has 4 items, and the biggest is 5.' },
  { id: 'sql-where', lang: 'sql', question: 'Which part of this query picks WHICH rows come back?', code: "SELECT name FROM users WHERE age > 18;", options: ['SELECT name', 'FROM users', 'WHERE age > 18', 'The semicolon'], answer: 2, explanation: 'WHERE filters rows. SELECT picks columns; FROM picks the table.' },
  { id: 'http-status', lang: 'bash', question: 'What does the HTTP status code 404 mean?', options: ['Server error', 'Not found', 'Success', 'Redirect'], answer: 1, explanation: '404 Not Found: the server has nothing at that address. 200 is OK, 500 is a server error.' },
  { id: 'js-equality', lang: 'js', question: 'What does this print?', code: 'console.log(0 == "", 0 === "");', options: ['true true', 'false false', 'true false', 'false true'], answer: 2, explanation: '== converts "" to 0 first, so it is true. === also checks type, so it is false. Prefer ===.' },
  { id: 'react-state', lang: 'jsx', question: 'Which line correctly adds state to a component?', options: ['let count = 0;', 'const [count, setCount] = useState(0);', 'this.count = 0;', 'state count = 0;'], answer: 1, explanation: 'useState returns the current value and a function to change it. Changing it re-renders the component.' },
];

// Days since 1 Jan 1970 in the learner's local time zone: the same number all day long.
export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000);
}

export function challengeFor(date = new Date()) {
  return challenges[dayNumber(date) % challenges.length];
}
