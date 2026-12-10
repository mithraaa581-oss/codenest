// VIDEO TUTORIALS
// Free YouTube tutorials from well-known teaching channels, in English, Tamil and Hindi.
// CodeNest does not host these videos: they play from YouTube, and all credit goes to the creators.
//
// Videos are grouped by SUBJECT. A subject can belong to several roadmap lessons
// (`topics`, the ids from data/roadmap.js) and/or a language track (`track`, from data/tracks.js).
// That way one good React video shows up on every React lesson.
//
//   video fields:
//     lang    – 'en' | 'ta' | 'hi' (see VIDEO_LANGUAGES below)
//     id      – the YouTube video id: the part after "watch?v=" in the video's link
//     title   – a short title in plain words (the original YouTube titles are often very long)
//     channel – who made it, so learners can find and subscribe to the creator
//     length  – how long it is, as YouTube shows it
//
// To add a video: copy one line, paste the new id, and check it plays on the Tutorials page.
// To add a language: add it to VIDEO_LANGUAGES, then add videos with that `lang`.

export const VIDEO_LANGUAGES = [
  { code: 'en', native: 'English', english: 'English' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil' },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi' },
];

export const tutorialSubjects = [
  /* ───────────── Web foundations ───────────── */
  {
    id: 'web',
    title: 'How the web works',
    emoji: '🌐',
    topics: ['how-web-works'],
    videos: [
      { lang: 'en', id: '7_LPdttKXPc', title: 'How the internet works in 5 minutes', channel: 'Aaron', length: '4:49' },
      { lang: 'en', id: 'zN8YNNHcaZc', title: 'How does the internet work? (full course)', channel: 'freeCodeCamp.org', length: '1:42:43' },
      { lang: 'ta', id: 'AMyOvKRk76g', title: 'How websites work: internet and websites', channel: 'Yaabi Academy', length: '13:03' },
      { lang: 'ta', id: 'hlkAuFXHFWM', title: 'What is the internet and how does it work?', channel: 'A2D Channel', length: '6:33' },
      { lang: 'hi', id: 'YtxLexm-9pI', title: 'How the internet works (animated)', channel: 'Apna College', length: '7:42' },
      { lang: 'hi', id: 'YE-dA5ZXCs0', title: 'How the internet works, for beginners', channel: 'Tanay Pratap', length: '10:57' },
    ],
  },
  {
    id: 'html',
    title: 'HTML',
    emoji: '📄',
    topics: ['html-basics', 'semantic-html'],
    videos: [
      { lang: 'en', id: 'qz0aGYrrlhU', title: 'HTML crash course for beginners', channel: 'Programming with Mosh', length: '1:09:34' },
      { lang: 'en', id: 'HD13eq_Pmp8', title: 'Learn HTML in 1 hour', channel: 'Bro Code', length: '1:00:00' },
      { lang: 'ta', id: 'FYErehuSuuw', title: 'HTML basics and beyond', channel: 'Error Makes Clever', length: '1:39:38' },
      { lang: 'ta', id: '3jkub2c0kLA', title: 'HTML full course in 2 hours', channel: 'code io - Tamil', length: '1:58:38' },
      { lang: 'hi', id: 'HcOc7P5BMi4', title: 'Complete HTML with notes & code', channel: 'Apna College', length: '2:06:00' },
      { lang: 'hi', id: 'BsDoLVMnmZs', title: 'HTML tutorial for beginners (with notes)', channel: 'CodeWithHarry', length: '3:11:12' },
    ],
  },
  {
    id: 'css',
    title: 'CSS',
    emoji: '🎨',
    topics: ['css-basics'],
    videos: [
      { lang: 'en', id: 'wRNinF7YQqQ', title: 'Learn CSS in 1 hour', channel: 'Bro Code', length: '1:00:00' },
      { lang: 'en', id: 'ieTHC78giGQ', title: 'CSS full course, with Flexbox and Grid', channel: 'freeCodeCamp.org', length: '1:25:39' },
      { lang: 'ta', id: 'vfs1wBDoqBY', title: 'CSS box model and layout for beginners', channel: 'Error Makes Clever', length: '1:42:10' },
      { lang: 'ta', id: 'l0BTo4VGVVs', title: 'CSS for beginners: full course', channel: 'code io - Tamil', length: '3:43:36' },
      { lang: 'hi', id: 'ESnrn1kAD4E', title: 'Complete CSS with project, notes & code', channel: 'Apna College', length: '7:18:24' },
      { lang: 'hi', id: 'EUtlj7xdO1o', title: 'CSS in one shot', channel: 'College Wallah', length: '1:43:12' },
    ],
  },
  {
    id: 'layout',
    title: 'Flexbox & Grid',
    emoji: '📐',
    topics: ['css-layout'],
    videos: [
      { lang: 'en', id: 'wsTv9y931o8', title: 'Learn CSS Flexbox in 20 minutes', channel: 'Coding2GO', length: '20:37' },
      { lang: 'en', id: 'JYfiaSKeYhE', title: 'CSS Grid course', channel: 'Coding2GO', length: '21:16' },
      { lang: 'ta', id: 'hVWhsHOQbXM', title: 'Learn CSS Flexbox with a project', channel: 'Error Makes Clever', length: '30:00' },
      { lang: 'ta', id: 'VN9hkmTvq3Y', title: 'CSS Grid complete tutorial', channel: 'Logic First Tamil', length: '26:17' },
      { lang: 'hi', id: 'DWk2mndNTHY', title: 'CSS Flexbox masterclass', channel: 'CodeWithHarry', length: '27:58' },
      { lang: 'hi', id: 'oJXmXzfjrBY', title: 'CSS Flexbox in one video', channel: 'Coding Shuttle by Anuj Bhaiya', length: '31:56' },
    ],
  },

  /* ───────────── JavaScript ───────────── */
  {
    id: 'javascript',
    title: 'JavaScript',
    emoji: '⚡',
    topics: ['js-variables', 'js-functions', 'js-control'],
    track: 'javascript',
    videos: [
      { lang: 'en', id: 'W6NZfCO5SIk', title: 'JavaScript for beginners', channel: 'Programming with Mosh', length: '48:17' },
      { lang: 'en', id: 'PkZNo7MFNFg', title: 'Learn JavaScript: full course', channel: 'freeCodeCamp.org', length: '3:26:43' },
      { lang: 'ta', id: 'poo0BXryffI', title: 'JavaScript for beginners, with a mini project', channel: 'Error Makes Clever', length: '4:35:10' },
      { lang: 'ta', id: 'bHExCmA65pY', title: 'JavaScript full course', channel: 'Logic First Tamil', length: '8:26:01' },
      { lang: 'hi', id: 'hKB-YGF14SY', title: 'JavaScript full course (with notes)', channel: 'CodeWithHarry', length: '3:44:17' },
    ],
  },
  {
    id: 'dom',
    title: 'The DOM & events',
    emoji: '🌳',
    topics: ['js-dom'],
    videos: [
      { lang: 'en', id: 'NO5kUNxGIu0', title: 'The JavaScript DOM in 5 minutes', channel: 'Bro Code', length: '5:01' },
      { lang: 'en', id: '5fb2aPlgoys', title: 'DOM manipulation: full course', channel: 'freeCodeCamp.org', length: '2:41:21' },
      { lang: 'ta', id: 'ULr1zldSUOM', title: 'DOM handling in JavaScript', channel: 'code io - Tamil', length: '19:49' },
      { lang: 'hi', id: '7zcXPCt8Ck0', title: 'DOM: Document Object Model', channel: 'Shradha Khapra', length: '1:22:31' },
      { lang: 'hi', id: 'oxO1Z5L5S4c', title: 'Document Object Model in JavaScript', channel: 'CodeWithHarry', length: '8:51' },
    ],
  },
  {
    id: 'async',
    title: 'Async JavaScript',
    emoji: '⏳',
    topics: ['js-async'],
    videos: [
      { lang: 'en', id: '9j1dZwFEJ-c', title: 'async/await is easy', channel: 'Bro Code', length: '4:39' },
      { lang: 'en', id: 'A5PiecCRnE0', title: 'JavaScript promises in 8 minutes', channel: 'Coding2GO', length: '8:42' },
      { lang: 'ta', id: 'QDA4UANRuGc', title: 'Promises in JavaScript', channel: 'code io - Tamil', length: '20:50' },
      { lang: 'ta', id: 'UAtGCxVGv1o', title: 'async and await', channel: 'Logic First Tamil', length: '7:32' },
      { lang: 'hi', id: 'd3jXofmQm44', title: 'Callbacks, promises & async/await', channel: 'Shradha Khapra', length: '1:23:55' },
      { lang: 'hi', id: 'zgt5oTD3rRc', title: 'Async JavaScript fundamentals', channel: 'Chai aur Code', length: '19:12' },
    ],
  },

  /* ───────────── Developer tools ───────────── */
  {
    id: 'terminal',
    title: 'The terminal',
    emoji: '💻',
    topics: ['terminal'],
    videos: [
      { lang: 'en', id: 'uwAqEzhyjtw', title: 'Command line crash course', channel: 'Traversy Media', length: '44:53' },
      { lang: 'ta', id: 'j5OrQv9NUEg', title: 'Windows commands everyone should know', channel: 'A2D Channel', length: '16:58' },
      { lang: 'hi', id: 'Byx4sgLR88E', title: 'Linux commands for beginners in one video', channel: 'M Prashant', length: '2:48:25' },
    ],
  },
  {
    id: 'git',
    title: 'Git & GitHub',
    emoji: '🌿',
    topics: ['git'],
    videos: [
      { lang: 'en', id: 'RGOj5yH7evk', title: 'Git and GitHub for beginners: crash course', channel: 'freeCodeCamp.org', length: '1:08:30' },
      { lang: 'ta', id: 'VIBWdLLq9kQ', title: 'Git and GitHub: branching, merging & pull requests', channel: 'Error Makes Clever', length: '1:22:09' },
      { lang: 'ta', id: 'WzO6VynQ7UM', title: 'Git & GitHub complete tutorial', channel: 'Hareesh Rajendran', length: '52:28' },
      { lang: 'hi', id: 'Ez8F0nW6S-w', title: 'Complete Git and GitHub tutorial', channel: 'Apna College', length: '1:14:17' },
      { lang: 'hi', id: 'q8EevlEpQ2A', title: 'Complete Git and GitHub course', channel: 'Chai aur Code', length: '2:54:56' },
    ],
  },
  {
    id: 'devtools',
    title: 'Browser DevTools',
    emoji: '🔍',
    topics: ['devtools'],
    videos: [
      { lang: 'en', id: 't1c5tNPpXjs', title: 'Intro to Chrome DevTools', channel: 'Chrome for Developers', length: '5:34' },
      { lang: 'en', id: 'gTVpBbFWry8', title: 'Chrome DevTools crash course', channel: 'freeCodeCamp.org', length: '1:14:51' },
      { lang: 'ta', id: '5SUToJWDR8s', title: 'Debugging faster with Chrome DevTools', channel: 'Hareesh Rajendran', length: '49:09' },
      { lang: 'hi', id: 'buxedopZbKM', title: 'Using Chrome developer tools', channel: 'CodeWithHarry', length: '12:42' },
    ],
  },

  /* ───────────── React ───────────── */
  {
    id: 'react',
    title: 'React',
    emoji: '⚛️',
    topics: ['react-components', 'react-props', 'react-state', 'react-effects', 'react-router'],
    videos: [
      { lang: 'en', id: 'SqcY0GlETPk', title: 'React tutorial for beginners', channel: 'Programming with Mosh', length: '1:20:04' },
      { lang: 'ta', id: 'YZPvkKUD5m0', title: 'What is React? In 8 minutes', channel: 'Brototype Tamil', length: '7:40' },
      { lang: 'ta', id: 'Uv7cKlZFXU8', title: 'React full course for beginners', channel: 'Balachandra', length: '10:22:51' },
      { lang: 'hi', id: 'RGKi6LSPDLU', title: 'React full course in one video', channel: 'CodeWithHarry', length: '2:12:57' },
      { lang: 'hi', id: 'FxgM9k1rg0Q', title: 'Complete React course with projects (part 1)', channel: 'Chai aur Code', length: '8:32:05' },
    ],
  },

  /* ───────────── Back end ───────────── */
  {
    id: 'node',
    title: 'Node.js & Express',
    emoji: '🟢',
    topics: ['node-basics', 'express', 'npm', 'env-vars'],
    videos: [
      { lang: 'en', id: 'TlB_eWDSMt4', title: 'Node.js tutorial for beginners', channel: 'Programming with Mosh', length: '1:18:16' },
      { lang: 'en', id: 'SccSCuHhOw0', title: 'Learn Express in 35 minutes', channel: 'Web Dev Simplified', length: '36:03' },
      { lang: 'ta', id: 'h7yK1BAvDpc', title: 'Node.js explained: why and how to install', channel: 'Brototype Tamil', length: '10:17' },
      { lang: 'ta', id: 'J4aMJ53PQsk', title: 'Node.js & Express full course', channel: 'code io - Tamil', length: '8:16:10' },
      { lang: 'hi', id: 'BLl32FvcdVM', title: 'Node.js tutorial', channel: 'CodeWithHarry', length: '1:48:50' },
      { lang: 'hi', id: '7H_QH9nipNs', title: 'Express.js tutorial', channel: 'CodeWithHarry', length: '1:20:51' },
    ],
  },
  {
    id: 'api',
    title: 'REST APIs & login',
    emoji: '🔌',
    topics: ['rest-apis', 'auth'],
    videos: [
      { lang: 'en', id: '-mN3VyJuCjM', title: 'What is a REST API?', channel: 'ByteByteGo', length: '5:21' },
      { lang: 'en', id: 'Y2H3DXDeS3Q', title: 'JWT (JSON Web Tokens) in under 10 minutes', channel: 'Ariel Weinberger', length: '9:18' },
      { lang: 'ta', id: '37eRt5sl7ZE', title: 'What is an API? REST explained', channel: 'Simply Byte - Tamil', length: '8:12' },
      { lang: 'ta', id: 'Zh6CrNu_3YY', title: 'API design tutorial for beginners', channel: 'Hareesh Rajendran', length: '1:01:40' },
      { lang: 'hi', id: '6SJQ5eOChrA', title: 'REST APIs with Node, Express & MongoDB', channel: "Coder's Gyan", length: '5:16:37' },
    ],
  },
  {
    id: 'sql',
    title: 'Databases & SQL',
    emoji: '🗄️',
    topics: ['db-concepts', 'sql', 'orm'],
    videos: [
      { lang: 'en', id: '7S_tz1z_5bA', title: 'SQL course for beginners', channel: 'Programming with Mosh', length: '3:10:19' },
      { lang: 'ta', id: 'QvTo1_-n0UE', title: 'What is SQL? What is MySQL?', channel: 'Error Makes Clever', length: '5:50' },
      { lang: 'ta', id: 'r5IyLq2k2Ps', title: 'SQL beginner full course', channel: 'Logic First Tamil', length: '3:06:56' },
      { lang: 'hi', id: 'yH1zCq-iaeU', title: 'What is SQL? Introduction to databases', channel: 'Rishabh Mishra', length: '7:12' },
      { lang: 'hi', id: 'On9eSN3F8w0', title: 'Full SQL course for beginners', channel: 'Rishabh Mishra', length: '2:34:45' },
    ],
  },
  {
    id: 'deploy',
    title: 'Putting your site online',
    emoji: '🚀',
    topics: ['deploy', 'portfolio'],
    videos: [
      { lang: 'en', id: 'e5AwNU3Y2es', title: 'Host a website on GitHub Pages for free', channel: 'IdeaSpot', length: '5:32' },
      { lang: 'ta', id: 'agVMLJN-5ZU', title: 'Publish your website online for free in 10 minutes', channel: 'Brototype Tamil', length: '9:31' },
      { lang: 'hi', id: '4eMnz8VbgyM', title: 'Host a website for free with GitHub Pages', channel: 'Coding Shuttle by Anuj Bhaiya', length: '7:57' },
    ],
  },

  /* ───────────── Programming languages ───────────── */
  {
    id: 'python',
    title: 'Python',
    emoji: '🐍',
    track: 'python',
    videos: [
      { lang: 'en', id: 'kqtD5dpn9C8', title: 'Python for beginners in 1 hour', channel: 'Programming with Mosh', length: '1:00:06' },
      { lang: 'en', id: 'rfscVS0vtbw', title: 'Learn Python: full course', channel: 'freeCodeCamp.org', length: '4:26:52' },
      { lang: 'ta', id: 'm67-bOpOoPU', title: 'Python full course for beginners', channel: 'Error Makes Clever', length: '9:38:04' },
      { lang: 'hi', id: 'UrsmFxEIp5k', title: 'Complete Python course', channel: 'CodeWithHarry', length: '10:53:55' },
      { lang: 'hi', id: 'q3AuP01daL4', title: 'Python full course for beginners', channel: 'Apna College', length: '2:02:33' },
    ],
  },
  {
    id: 'java',
    title: 'Java',
    emoji: '☕',
    track: 'java',
    videos: [
      { lang: 'en', id: 'eIrMbAQSU34', title: 'Java full course for beginners', channel: 'Programming with Mosh', length: '2:30:48' },
      { lang: 'ta', id: '3FxJ262NEUc', title: 'Learn the basics of Java in 2 hours', channel: 'code io - Tamil', length: '2:00:14' },
      { lang: 'ta', id: 'kGxSyqKbzsc', title: 'Java full course for beginners', channel: 'Error Makes Clever', length: '8:30:49' },
      { lang: 'hi', id: 'UmnCZ7-9yDY', title: 'Learn Java in 2 hours', channel: 'Apna College', length: '2:04:35' },
      { lang: 'hi', id: 'rV_3Lewxx6o', title: 'Java tutorial', channel: 'CodeWithHarry', length: '2:30:02' },
    ],
  },
  {
    id: 'cpp',
    title: 'C++',
    emoji: '⚙️',
    track: 'cpp',
    videos: [
      { lang: 'en', id: 'ZzaPdXTrSb8', title: 'Learn C++ in 1 hour', channel: 'Programming with Mosh', length: '1:22:56' },
      { lang: 'en', id: '-TkoO8Z07hI', title: 'C++ full course', channel: 'Bro Code', length: '6:00:00' },
      { lang: 'ta', id: '55lEuBLBTB8', title: 'Learn C++: complete guide', channel: 'Tamil Hacks 2.0', length: '1:33:38' },
      { lang: 'ta', id: 'VnaKu8_H3jU', title: 'C++ programming full course', channel: 'code io - Tamil', length: '10:06:57' },
      { lang: 'hi', id: 'yGB9jhsEsr8', title: 'C++ tutorial for beginners', channel: 'CodeWithHarry', length: '1:16:49' },
      { lang: 'hi', id: 'e7sAf4SbS_g', title: 'C++ in one shot', channel: 'College Wallah', length: '11:44:22' },
    ],
  },
];

// Every video's `lang` must be listed here, so a typo shows up during development.
const LANGUAGE_CODES = VIDEO_LANGUAGES.map((l) => l.code);

// The subject whose videos belong on a roadmap lesson, e.g. 'react-props' → the React subject.
export function subjectForTopic(topicId) {
  return tutorialSubjects.find((s) => s.topics?.includes(topicId)) ?? null;
}

// The subject for a language track page, e.g. 'python'.
export function subjectForTrack(trackId) {
  return tutorialSubjects.find((s) => s.track === trackId) ?? null;
}

export function videosIn(subject, lang) {
  return subject.videos.filter((v) => v.lang === lang);
}

// Find a video by its YouTube id, together with the subject it belongs to.
export function findVideo(videoId) {
  for (const subject of tutorialSubjects) {
    const video = subject.videos.find((v) => v.id === videoId);
    if (video) return { video, subject };
  }
  return null;
}

export const totalVideos =tutorialSubjects.reduce((n, s) => n + s.videos.length, 0);

if (import.meta.env?.DEV) {
  for (const subject of tutorialSubjects) {
    for (const video of subject.videos) {
      if (!LANGUAGE_CODES.includes(video.lang)) console.warn(`tutorials.js: "${video.id}" has unknown lang "${video.lang}"`);
    }
  }
}
