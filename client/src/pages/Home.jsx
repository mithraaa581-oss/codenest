// Home page: explains what CodeNest is and sends visitors to the roadmap.
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Code, Dumbbell, Hammer, Map, Moon, Sparkles, TrendingUp,
} from 'lucide-react';

import { roadmap, totalTopics } from '../data/roadmap.js';
import { quizzes } from '../data/quizzes.js';
import { projects } from '../data/projects.js';
import { stageIcons } from '../data/stageIcons.js';
import { useProgress } from '../hooks/useProgress.js';
import TypingCode from '../components/TypingCode.jsx';
import '../components/CodeBlock.css'; // token colours used by TypingCode
import './Home.css';

const features = [
  { icon: Map, color: '#4f46e5', title: 'A clear roadmap', text: 'Seven stages in the right order, from your first HTML tag to a deployed app. No guessing what comes next.' },
  { icon: BookOpen, color: '#0369a1', title: 'Plain-English lessons', text: 'Every topic explained simply, with key points, runnable code, pro tips and the mistakes to avoid.' },
  { icon: Dumbbell, color: '#be185d', title: 'Practice that sticks', text: 'Quick quizzes with instant explanations, keyboard shortcuts and saved best scores.' },
  { icon: Hammer, color: '#c2410c', title: 'Real projects', text: 'Six portfolio projects from beginner to advanced, each broken down into clear steps.' },
  { icon: TrendingUp, color: '#15803d', title: 'Track your progress', text: 'Tick off lessons and watch your progress ring fill up. Saved automatically in your browser.' },
  { icon: Moon, color: '#7c3aed', title: 'Easy on the eyes', text: 'Light and dark themes, readable typography, and fully keyboard and screen-reader friendly.' },
];

const tech = [
  { name: 'HTML', color: '#e34f26' },
  { name: 'CSS', color: '#2965f1' },
  { name: 'JavaScript', color: '#f7df1e' },
  { name: 'Git', color: '#f05032' },
  { name: 'React', color: '#61dafb' },
  { name: 'Node.js', color: '#5fa04e' },
  { name: 'Express', color: '#a3a3a3' },
  { name: 'SQL', color: '#336791' },
];

const steps = [
  { title: 'Learn', text: 'Read a short lesson and run the example code yourself.', icon: BookOpen },
  { title: 'Practise', text: 'Check your understanding with a quiz before moving on.', icon: Dumbbell },
  { title: 'Build', text: 'Turn your skills into a project for your portfolio.', icon: Hammer },
];

const faqs = [
  { q: 'Do I need any experience?', a: 'No. The roadmap starts with how the web works and explains every term the first time it appears.' },
  { q: 'How long does it take?', a: 'About 24 weeks at a few hours a day. Go at your own pace; your progress is saved in your browser.' },
  { q: 'What do I need installed?', a: 'Just a browser to start. From the Developer Tools stage you will install VS Code, Node.js and Git, and the lessons show you how.' },
  { q: 'Is CodeNest free?', a: 'Yes. All lessons, quizzes and project guides are free to use.' },
];

export default function Home() {
  const { doneCount, nextTopic } = useProgress();
  const started = doneCount > 0;

  const stats = [
    { value: roadmap.length, label: 'stages' },
    { value: totalTopics, label: 'lessons' },
    { value: quizzes.reduce((n, q) => n + q.questions.length, 0), label: 'quiz questions' },
    { value: projects.length, label: 'projects' },
  ];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="hero__glow" aria-hidden />
        <div className="container hero__inner">
          <div className="hero__copy fade-up">
            <span className="badge badge--light">
              <Sparkles size={13} aria-hidden /> Free · Beginner friendly · Self-paced
            </span>
            <h1>
              Learn full-stack development,{' '}
              <span className="gradient-text">one step at a time</span>
            </h1>
            <p className="hero__lead">
              A structured path from zero to building and deploying real web apps, with
              clear lessons, hands-on code, quizzes and portfolio projects.
            </p>
            <div className="hero__actions">
              {started && nextTopic ? (
                <Link to={`/learn/${nextTopic.id}`} className="btn btn--gradient">
                  Continue: {nextTopic.title} <ArrowRight size={18} aria-hidden />
                </Link>
              ) : (
                <Link to="/learn/how-web-works" className="btn btn--gradient">
                  Start your first lesson <ArrowRight size={18} aria-hidden />
                </Link>
              )}
              <Link to="/roadmap" className="btn btn--ghost">
                Explore the roadmap
              </Link>
            </div>

            <dl className="hero__stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero__visual fade-up" style={{ animationDelay: '150ms' }}>
            <TypingCode />
            <div className="hero__float hero__float--a" aria-hidden>
              <span className="hero__float-dot" /> Lesson complete!
            </div>
            <div className="hero__float hero__float--b" aria-hidden>
              <Code size={14} /> {totalTopics} lessons
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Tech strip ---------- */}
      <section className="tech" aria-label="Technologies you will learn">
        <div className="container tech__inner">
          <span className="tech__label">You will learn</span>
          <ul className="tech__list">
            {tech.map((t) => (
              <li key={t.name}>
                <span className="tech__dot" style={{ background: t.color }} aria-hidden />
                {t.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <span className="eyebrow">Why CodeNest</span>
            <h2>Everything you need, in one place</h2>
            <p>No more jumping between scattered tutorials. One path, built for beginners.</p>
          </div>
          <div className="grid features">
            {features.map(({ icon: Icon, color, title, text }) => (
              <article key={title} className="card card--hover feature hue" style={{ '--hue': color }}>
                <span className="icon-box"><Icon size={22} aria-hidden /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Roadmap preview ---------- */}
      <section className="section section--soft">
        <div className="container">
          <div className="section-title">
            <span className="eyebrow">The path</span>
            <h2>Seven stages to full-stack</h2>
            <p>Each stage builds on the one before it. Click any stage to see its lessons.</p>
          </div>
          <ol className="path">
            {roadmap.map((stage, i) => {
              const Icon = stageIcons[stage.icon] ?? Code;
              return (
                <li key={stage.id} className="hue" style={{ '--hue': stage.color }}>
                  <Link to={`/roadmap#${stage.id}`} className="path__card">
                    <span className="path__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="icon-box"><Icon size={20} aria-hidden /></span>
                    <strong>{stage.title}</strong>
                    <span className="path__meta">{stage.topics.length} lessons · ~{stage.weeks} wks</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <span className="eyebrow">How it works</span>
            <h2>A simple loop for every topic</h2>
          </div>
          <ol className="steps">
            {steps.map(({ title, text, icon: Icon }, i) => (
              <li key={title} className="steps__item">
                <span className="steps__number" aria-hidden>
                  <Icon size={22} />
                  <small>{i + 1}</small>
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section section--soft">
        <div className="container faq">
          <div className="section-title">
            <span className="eyebrow">Questions</span>
            <h2>Frequently asked</h2>
          </div>
          {/* <details> is a built-in accordion: no JavaScript needed. */}
          {faqs.map((f) => (
            <details key={f.q} className="faq__item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="section">
        <div className="container">
          <div className="cta">
            <h2>Ready to write your first line of code?</h2>
            <p>Your progress is saved in your browser, so start now and come back any time.</p>
            <Link to="/learn/how-web-works" className="btn btn--ghost cta__btn">
              Start with “How the web works” <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
