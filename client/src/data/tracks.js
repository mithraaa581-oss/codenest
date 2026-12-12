// PROGRAMMING LANGUAGE TRACKS
// Each track teaches the basics of one programming language in short lessons.
// Like the roadmap, this is plain data: add a lesson object and it appears on the site.
//
//   id       – used in the URL (/languages/python) and to save progress, so never change it
//   codeLang – which colours CodeBlock uses (see utils/highlight.js)
//   runnable – true when the code can run in the CodeNest playground (only JavaScript for now)
//   lessons  – { id, title, text: [paragraphs], code, output, tryIt }
//              `output` is what the code prints, so you can check it even without running it
//   quiz     – questions in the same shape as data/quizzes.js
//
// Lesson ids must be unique across ALL tracks, so each starts with the track's short prefix.

export const tracks = [
  /* ───────────── Python ───────────── */
  {
    id: 'python',
    name: 'Python',
    emoji: '🐍',
    color: '#3776ab',
    codeLang: 'python',
    level: 'Beginner',
    runnable: false,
    tagline: 'Reads almost like English. The most popular first language in the world.',
    usedFor: ['AI & data science', 'Automation scripts', 'Web back ends', 'Teaching'],
    hello: 'print("Hello, world!")',
    lessons: [
      {
        id: 'py-print',
        title: 'Your first program',
        text: [
          'print() shows text on the screen. Text goes inside quotes and is called a string.',
          'Lines that start with # are comments: Python skips them, so they are notes for humans.',
        ],
        code: `# This is a comment
print("Hello, world!")
print("I am learning Python")
print(2 + 3)`,
        output: `Hello, world!
I am learning Python
5`,
        tryIt: 'Print your own name and your favourite food on two lines.',
      },
      {
        id: 'py-variables',
        title: 'Variables & types',
        text: [
          'A variable is a named box that holds a value. You create one with = and you do not need to say its type.',
          'The common types are str (text), int (whole numbers), float (decimals) and bool (True or False). f-strings put variables inside text.',
        ],
        code: `name = "Asha"
age = 21
height = 1.62
is_student = True

print(f"{name} is {age} years old")
print(type(height))`,
        output: `Asha is 21 years old
<class 'float'>`,
        tryIt: 'Make a variable for your city and print "I live in …" with an f-string.',
      },
      {
        id: 'py-conditions',
        title: 'Making decisions',
        text: [
          'if runs code only when a condition is True. elif checks another condition, else catches everything left.',
          'Python uses indentation (4 spaces) to show which lines belong inside the if. There are no curly braces.',
        ],
        code: `marks = 72

if marks >= 90:
    print("Grade A")
elif marks >= 60:
    print("Grade B")
else:
    print("Keep practising")`,
        output: 'Grade B',
        tryIt: 'Change marks to 95, then to 40, and predict the output before you run it.',
      },
      {
        id: 'py-loops',
        title: 'Loops',
        text: [
          'A for loop repeats code once for every item. range(1, 6) gives the numbers 1, 2, 3, 4, 5 (the end is not included).',
          'A while loop repeats as long as its condition stays True, so make sure something changes inside it.',
        ],
        code: `for i in range(1, 6):
    print(i, "x 3 =", i * 3)

count = 3
while count > 0:
    print("Countdown:", count)
    count -= 1`,
        output: `1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
4 x 3 = 12
5 x 3 = 15
Countdown: 3
Countdown: 2
Countdown: 1`,
        tryIt: 'Print the 7 times table from 1 to 10.',
      },
      {
        id: 'py-collections',
        title: 'Lists & dictionaries',
        text: [
          'A list keeps items in order: ["tea", "coffee"]. Positions start at 0, and append() adds to the end.',
          'A dictionary stores key–value pairs, like a real dictionary stores a word and its meaning.',
        ],
        code: `fruits = ["mango", "banana"]
fruits.append("guava")
print(fruits[0], len(fruits))

student = {"name": "Ravi", "score": 88}
print(student["name"], "scored", student["score"])`,
        output: `mango 3
Ravi scored 88`,
        tryIt: 'Make a list of three friends and print each one with a for loop.',
      },
      {
        id: 'py-functions',
        title: 'Functions',
        text: [
          'A function is a named, reusable block of code. def creates it, and return sends a value back.',
          'Parameters are the inputs inside the brackets. Functions let you write something once and use it many times.',
        ],
        code: `def area(width, height):
    return width * height

def greet(name="friend"):
    print(f"Vanakkam, {name}!")

print(area(4, 5))
greet("Meena")
greet()`,
        output: `20
Vanakkam, Meena!
Vanakkam, friend!`,
        tryIt: 'Write a function is_even(n) that returns True when n is even.',
      },
    ],
    quiz: [
      { question: 'What does print(10 // 3) show in Python?', options: ['3.33', '3', '1', '10'], answer: 1, explanation: '// is "floor division": it divides and drops the decimal part. 10 / 3 would give 3.333…' },
      { question: 'How does Python know which lines are inside an if?', options: ['Curly braces { }', 'The word end', 'Indentation (spaces)', 'Semicolons'], answer: 2, explanation: 'Python uses indentation. Lines indented under the if belong to it.' },
      { question: 'What is the first item of colors = ["red", "green"]?', options: ['colors[1]', 'colors[0]', 'colors.first', 'colors(0)'], answer: 1, explanation: 'Positions (indexes) start at 0, so colors[0] is "red".' },
      { question: 'Which keyword creates a function?', options: ['function', 'func', 'def', 'fn'], answer: 2, explanation: 'def is short for "define": def greet(): …' },
    ],
  },

  /* ───────────── JavaScript ───────────── */
  {
    id: 'javascript',
    name: 'JavaScript',
    emoji: '⚡',
    color: '#ca8a04',
    codeLang: 'js',
    level: 'Beginner',
    runnable: true,
    tagline: 'The language of the web. Runs in every browser, and on servers with Node.js.',
    usedFor: ['Websites', 'Web apps (React)', 'Servers (Node.js)', 'Mobile apps'],
    hello: 'console.log("Hello, world!");',
    lessons: [
      {
        id: 'js1-console',
        title: 'Your first program',
        text: [
          'console.log() prints a message to the console. In a browser, open DevTools (F12) to see it; in the CodeNest playground it appears under your code.',
          'Comments start with //. Statements usually end with a semicolon.',
        ],
        code: `// This is a comment
console.log("Hello, world!");
console.log("I am learning JavaScript");
console.log(2 + 3);`,
        output: `Hello, world!
I am learning JavaScript
5`,
        tryIt: 'Print your name, then print the result of 12 * 12.',
      },
      {
        id: 'js1-variables',
        title: 'Variables & types',
        text: [
          'Use const for values that will not be reassigned and let for values that change. Avoid the old var.',
          'Main types: string, number, boolean, null, undefined, plus arrays and objects. Template literals (backticks) put values inside text.',
        ],
        code: `const name = "Asha";
let age = 21;
age = age + 1;

console.log(\`\${name} is \${age} years old\`);
console.log(typeof age);`,
        output: `Asha is 22 years old
number`,
        tryIt: 'Try to change const name to another value. What error do you get?',
      },
      {
        id: 'js1-conditions',
        title: 'Making decisions',
        text: [
          'if / else if / else run different code depending on a condition. The code inside goes between curly braces.',
          'Always compare with === (strict equal). == converts types first and can surprise you: 0 == "" is true!',
        ],
        code: `const marks = 72;

if (marks >= 90) {
  console.log("Grade A");
} else if (marks >= 60) {
  console.log("Grade B");
} else {
  console.log("Keep practising");
}

console.log(5 === "5", 5 == "5");`,
        output: `Grade B
false true`,
        tryIt: 'Write a check that prints "Weekend!" when day is "Saturday" or "Sunday" (use ||).',
      },
      {
        id: 'js1-loops',
        title: 'Loops & arrays',
        text: [
          'An array is an ordered list: ["tea", "coffee"]. for…of visits every item, and .length tells you how many there are.',
          'The classic for loop has three parts: start; condition; step.',
        ],
        code: `const fruits = ["mango", "banana"];
fruits.push("guava");

for (const fruit of fruits) {
  console.log("I like", fruit);
}

for (let i = 1; i <= 3; i++) {
  console.log(i, "x 3 =", i * 3);
}`,
        output: `I like mango
I like banana
I like guava
1 x 3 = 3
2 x 3 = 6
3 x 3 = 9`,
        tryIt: 'Add up all numbers in [4, 8, 15, 16] with a loop and print the total.',
      },
      {
        id: 'js1-functions',
        title: 'Functions',
        text: [
          'A function is a reusable block of code. It can take parameters and return a value.',
          'Arrow functions are a shorter way to write the same thing: (a, b) => a * b.',
        ],
        code: `function area(width, height) {
  return width * height;
}

const greet = (name = "friend") => \`Vanakkam, \${name}!\`;

console.log(area(4, 5));
console.log(greet("Meena"));
console.log(greet());`,
        output: `20
Vanakkam, Meena!
Vanakkam, friend!`,
        tryIt: 'Write an arrow function isEven(n) that returns true for even numbers.',
      },
      {
        id: 'js1-objects',
        title: 'Objects & array methods',
        text: [
          'An object groups related values under names (keys): { name: "Ravi", score: 88 }. Read a value with a dot: student.name.',
          'Arrays have powerful methods: map changes every item, filter keeps some items, and both return a new array.',
        ],
        code: `const students = [
  { name: "Ravi", score: 88 },
  { name: "Priya", score: 95 },
  { name: "Arun", score: 54 },
];

const passed = students.filter((s) => s.score >= 60);
const names = passed.map((s) => s.name);

console.log(names);
console.log(students[1].name, "topped the class");`,
        output: `["Ravi","Priya"]
Priya topped the class`,
        tryIt: 'Use map to make a new array with every score increased by 5.',
      },
    ],
    quiz: [
      { question: 'Which keyword should you use for a value that will change later?', options: ['const', 'let', 'static', 'final'], answer: 1, explanation: 'let allows reassignment. Use const when the variable will not be reassigned.' },
      { question: 'What does 5 === "5" return?', options: ['true', 'false', 'undefined', 'An error'], answer: 1, explanation: '=== checks the value AND the type. 5 is a number, "5" is a string.' },
      { question: 'What does [1, 2, 3].filter(n => n > 1) return?', options: ['[1]', '[2, 3]', '2', 'true'], answer: 1, explanation: 'filter keeps the items for which the function returns true.' },
      { question: 'Where does console.log() output appear in a browser?', options: ['On the page', 'In the DevTools console', 'In the address bar', 'Nowhere'], answer: 1, explanation: 'Open DevTools (F12) and choose the Console tab.' },
    ],
  },

  /* ───────────── Java ───────────── */
  {
    id: 'java',
    name: 'Java',
    emoji: '☕',
    color: '#c2410c',
    codeLang: 'java',
    level: 'Intermediate',
    runnable: false,
    tagline: 'Strict, structured and everywhere: Android apps, banks and big company systems.',
    usedFor: ['Android apps', 'Enterprise back ends', 'Banking systems', 'Campus placements'],
    hello: `public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, world!");
  }
}`,
    lessons: [
      {
        id: 'java-hello',
        title: 'Your first program',
        text: [
          'Every Java program lives inside a class. The program starts running in the special main method.',
          'System.out.println() prints a line. Every statement ends with a semicolon, and the file name must match the class name (Main.java).',
        ],
        code: `public class Main {
  public static void main(String[] args) {
    // Program starts here
    System.out.println("Hello, world!");
    System.out.println(2 + 3);
  }
}`,
        output: `Hello, world!
5`,
        tryIt: 'Print your name and your college or city on two lines.',
      },
      {
        id: 'java-variables',
        title: 'Variables & types',
        text: [
          'Java is statically typed: you say the type when you create a variable, and it can never hold another type.',
          'Common types: int (whole numbers), double (decimals), boolean (true/false), char (one letter) and String (text, with a capital S).',
        ],
        code: `String name = "Asha";
int age = 21;
double height = 1.62;
boolean isStudent = true;

System.out.println(name + " is " + age + " years old");
System.out.println("Student? " + isStudent);`,
        output: `Asha is 21 years old
Student? true`,
        tryIt: 'Try storing "hello" in an int variable. Read the compiler error: it is helping you!',
      },
      {
        id: 'java-conditions',
        title: 'Making decisions',
        text: [
          'if / else if / else work like in JavaScript, with the condition in brackets and the code in curly braces.',
          'Compare numbers with ==, but compare Strings with .equals(): name.equals("Asha").',
        ],
        code: `int marks = 72;

if (marks >= 90) {
  System.out.println("Grade A");
} else if (marks >= 60) {
  System.out.println("Grade B");
} else {
  System.out.println("Keep practising");
}`,
        output: 'Grade B',
        tryIt: 'Add a check that prints "Distinction" when marks is 75 or more.',
      },
      {
        id: 'java-loops',
        title: 'Loops',
        text: [
          'The for loop has three parts: start; condition; step. i++ means "add 1 to i".',
          'The while loop repeats as long as its condition is true.',
        ],
        code: `for (int i = 1; i <= 3; i++) {
  System.out.println(i + " x 3 = " + (i * 3));
}

int count = 3;
while (count > 0) {
  System.out.println("Countdown: " + count);
  count--;
}`,
        output: `1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
Countdown: 3
Countdown: 2
Countdown: 1`,
        tryIt: 'Print all even numbers from 2 to 20.',
      },
      {
        id: 'java-arrays',
        title: 'Arrays & ArrayList',
        text: [
          'An array has a fixed size: int[] marks = {70, 85, 90}. Positions start at 0.',
          'An ArrayList can grow and shrink. You import it from java.util and add items with .add().',
        ],
        code: `import java.util.ArrayList;

int[] marks = {70, 85, 90};
System.out.println("First: " + marks[0] + ", count: " + marks.length);

ArrayList<String> fruits = new ArrayList<>();
fruits.add("mango");
fruits.add("guava");
for (String fruit : fruits) {
  System.out.println("I like " + fruit);
}`,
        output: `First: 70, count: 3
I like mango
I like guava`,
        tryIt: 'Find the biggest number in an int array with a loop.',
      },
      {
        id: 'java-methods',
        title: 'Methods & classes',
        text: [
          'A method is Java\'s name for a function. Its return type comes first (int, void for "returns nothing").',
          'A class is a blueprint for objects. Each object has its own fields (data) and can use the class\'s methods.',
        ],
        code: `class Student {
  String name;
  int score;

  Student(String name, int score) {
    this.name = name;
    this.score = score;
  }

  boolean passed() {
    return score >= 60;
  }
}

Student ravi = new Student("Ravi", 88);
System.out.println(ravi.name + " passed: " + ravi.passed());`,
        output: 'Ravi passed: true',
        tryIt: 'Add a method grade() that returns "A" for scores of 90 or more, otherwise "B".',
      },
    ],
    quiz: [
      { question: 'Where does a Java program start running?', options: ['The first line of the file', 'The main method', 'The constructor', 'The import'], answer: 1, explanation: 'Java looks for public static void main(String[] args) and starts there.' },
      { question: 'Which type holds text in Java?', options: ['string', 'String', 'text', 'char'], answer: 1, explanation: 'String with a capital S. char holds only a single character.' },
      { question: 'How should you compare two Strings?', options: ['a == b', 'a.equals(b)', 'a === b', 'compare(a, b)'], answer: 1, explanation: '== checks if they are the same object in memory; .equals() checks the text.' },
      { question: 'What does void mean in a method?', options: ['It is private', 'It returns nothing', 'It is empty', 'It is static'], answer: 1, explanation: 'void methods do their job but do not return a value.' },
    ],
  },

  /* ───────────── C++ ───────────── */
  {
    id: 'cpp',
    name: 'C++',
    emoji: '🚀',
    color: '#0369a1',
    codeLang: 'cpp',
    level: 'Intermediate',
    runnable: false,
    tagline: 'Fast and close to the hardware. Powers games, browsers and competitive coding.',
    usedFor: ['Games & engines', 'Competitive programming', 'Embedded systems', 'High-speed software'],
    hello: `#include <iostream>
using namespace std;

int main() {
  cout << "Hello, world!" << endl;
  return 0;
}`,
    lessons: [
      {
        id: 'cpp-hello',
        title: 'Your first program',
        text: [
          '#include <iostream> brings in input/output tools. Every program starts in the main() function.',
          'cout << sends text to the screen; endl ends the line. return 0 tells the computer "finished without errors".',
        ],
        code: `#include <iostream>
using namespace std;

int main() {
  cout << "Hello, world!" << endl;
  cout << 2 + 3 << endl;
  return 0;
}`,
        output: `Hello, world!
5`,
        tryIt: 'Print your name and your age on two lines.',
      },
      {
        id: 'cpp-variables',
        title: 'Variables & input',
        text: [
          'Like Java, C++ is statically typed: int, double, bool, char and string.',
          'cin >> reads what the user types into a variable.',
        ],
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
  string name;
  int age;
  cout << "Name and age: ";
  cin >> name >> age;
  cout << name << " will be " << age + 1 << " next year" << endl;
  return 0;
}`,
        output: `Name and age: Asha 21
Asha will be 22 next year`,
        tryIt: 'Read two numbers and print their sum and their product.',
      },
      {
        id: 'cpp-conditions',
        title: 'Making decisions',
        text: [
          'if / else if / else choose what to run. Conditions go in brackets, code in curly braces.',
          '&& means AND, || means OR, ! means NOT.',
        ],
        code: `int marks = 72;

if (marks >= 90) {
  cout << "Grade A" << endl;
} else if (marks >= 60 && marks < 90) {
  cout << "Grade B" << endl;
} else {
  cout << "Keep practising" << endl;
}`,
        output: 'Grade B',
        tryIt: 'Check whether a year is a leap year (divisible by 4, but not by 100 unless also by 400).',
      },
      {
        id: 'cpp-loops',
        title: 'Loops',
        text: [
          'for (int i = 1; i <= 5; i++) repeats with a counter; while repeats while a condition is true.',
          'Loops are the heart of competitive programming: most problems are "loop over the input and compute something".',
        ],
        code: `int total = 0;
for (int i = 1; i <= 5; i++) {
  total += i;
}
cout << "Sum 1..5 = " << total << endl;

int n = 3;
while (n > 0) {
  cout << "Countdown: " << n << endl;
  n--;
}`,
        output: `Sum 1..5 = 15
Countdown: 3
Countdown: 2
Countdown: 1`,
        tryIt: 'Print the factorial of 6 (6 × 5 × 4 × 3 × 2 × 1).',
      },
      {
        id: 'cpp-vectors',
        title: 'Vectors',
        text: [
          'A vector is a list that can grow, from #include <vector>. push_back() adds an item, size() counts them.',
          'The range-for loop "for (int x : marks)" visits every item, like for…of in JavaScript.',
        ],
        code: `#include <vector>

vector<int> marks = {70, 85};
marks.push_back(90);

int best = marks[0];
for (int m : marks) {
  if (m > best) best = m;
}
cout << marks.size() << " marks, best is " << best << endl;`,
        output: '3 marks, best is 90',
        tryIt: 'Calculate the average of the marks vector.',
      },
      {
        id: 'cpp-functions',
        title: 'Functions',
        text: [
          'A function has a return type, a name and parameters: int area(int w, int h).',
          'Declare a function before main() (or write its prototype there) so main can use it.',
        ],
        code: `#include <iostream>
using namespace std;

int area(int width, int height) {
  return width * height;
}

bool isEven(int n) {
  return n % 2 == 0;
}

int main() {
  cout << area(4, 5) << endl;
  cout << boolalpha << isEven(7) << endl;
  return 0;
}`,
        output: `20
false`,
        tryIt: 'Write a function maxOfThree(a, b, c) that returns the largest number.',
      },
    ],
    quiz: [
      { question: 'What does cout << do?', options: ['Reads input', 'Prints output', 'Declares a variable', 'Ends the program'], answer: 1, explanation: 'cout ("see-out") sends output to the screen. cin reads input.' },
      { question: 'Which header gives you cout and cin?', options: ['<stdio>', '<iostream>', '<string>', '<vector>'], answer: 1, explanation: '#include <iostream> provides input/output streams.' },
      { question: 'How do you add an item to the end of a vector v?', options: ['v.add(x)', 'v.push(x)', 'v.push_back(x)', 'v.append(x)'], answer: 2, explanation: 'push_back adds an item to the end of a vector.' },
      { question: 'What does main() returning 0 mean?', options: ['The program failed', 'The program finished successfully', 'Nothing', 'Restart the program'], answer: 1, explanation: 'By convention, 0 means "everything went fine".' },
    ],
  },
];

export const findTrack = (id) => tracks.find((t) => t.id === id) ?? null;

export const totalTrackLessons = tracks.reduce((n, t) => n + t.lessons.length, 0);

// Each track's quiz, shaped like the quizzes in data/quizzes.js so <Quiz> can play it.
// The id starts with "track-" so its best score is saved next to the other quiz scores.
export const trackQuizzes = tracks.map((t) => ({
  id: `track-${t.id}`,
  title: `${t.name} quiz`,
  color: t.color,
  level: t.level,
  description: `Check the ${t.name} basics from the language track.`,
  questions: t.quiz,
}));

// "Which language should I learn first?" — each goal points at a track.
export const languageGoals = [
  { id: 'web', trackId: 'javascript', emoji: '🌐' },
  { id: 'data', trackId: 'python', emoji: '🤖' },
  { id: 'android', trackId: 'java', emoji: '📱' },
  { id: 'games', trackId: 'cpp', emoji: '🎮' },
];
