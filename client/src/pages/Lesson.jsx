// Lesson page: the full explanation for one roadmap topic, e.g. /learn/git.
// useParams() reads the :topicId part of the URL.
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, Circle, Clock, Lightbulb, Sparkles,
} from 'lucide-react';

import { allTopics, findTopic, roadmap } from '../data/roadmap.js';
import { lessons } from '../data/lessons.js';
import { useProgress } from '../hooks/useProgress.js';
import { subjectForTopic } from '../data/tutorials.js';
import CodeBlock from '../components/CodeBlock.jsx';
import VideoTutorials from '../components/VideoTutorials.jsx';
import { openMentorChat } from '../utils/chatEvents.js';
import NotFound from './NotFound.jsx';
import './Lesson.css';

export default function Lesson() {
  const { topicId } = useParams();
  const { isDone, toggle } = useProgress();

  const topic = findTopic(topicId);
  const lesson = lessons[topicId];
  if (!topic || !lesson) return <NotFound />;

  const { stage } = topic;
  const position = allTopics.findIndex((t) => t.id === topicId);
  const prev = allTopics[position - 1];
  const next = allTopics[position + 1];
  const done = isDone(topicId);
  const stageNumber = roadmap.indexOf(stage) + 1;

  return (
    // `key` restarts the fade-in animation whenever the lesson changes.
    <div key={topicId} className="hue" style={{ '--hue': stage.color }}>
      <header className="page-header lesson-header">
        <div className="container">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/roadmap">Roadmap</Link>
            <ChevronRight size={14} aria-hidden />
            <Link to={`/roadmap#${stage.id}`}>{stage.title}</Link>
            <ChevronRight size={14} aria-hidden />
            <span aria-current="page">{topic.title}</span>
          </nav>

          <h1>{topic.title}</h1>
          <p>{topic.detail}</p>

          <div className="lesson-header__meta">
            <span className="badge badge--light">Stage {stageNumber} · {stage.title}</span>
            <span className="badge badge--light"><Clock size={13} aria-hidden /> {lesson.minutes} min</span>
            <span className="badge badge--light">Lesson {position + 1} of {allTopics.length}</span>
            {done && <span className="badge badge--done"><Check size={13} aria-hidden /> Completed</span>}
          </div>
        </div>
      </header>

      <div className="container lesson fade-up">
        <article className="lesson__main">
          <section aria-labelledby="explain">
            <h2 id="explain">The idea</h2>
            {lesson.intro.map((paragraph) => (
              <p key={paragraph} className="lesson__lead">{paragraph}</p>
            ))}
          </section>

          <section aria-labelledby="points" className="card lesson__points">
            <h2 id="points">Key points</h2>
            <ul>
              {lesson.points.map((point) => (
                <li key={point}>
                  <CheckCircle2 size={20} aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="example">
            <h2 id="example">Example</h2>
            <CodeBlock code={lesson.code.source} lang={lesson.code.lang} title={lesson.code.title} />
            <p className="lesson__hint">Copy it, run it, then change something and see what happens.</p>
          </section>

          {/* Videos for this topic in English, Tamil or Hindi (data/tutorials.js). */}
          <VideoTutorials subject={subjectForTopic(topicId)} />

          <div className="callouts">
            <aside className="callout callout--tip">
              <Lightbulb size={20} aria-hidden />
              <div>
                <strong>Pro tip</strong>
                <p>{lesson.tip}</p>
              </div>
            </aside>
            <aside className="callout callout--warn">
              <AlertTriangle size={20} aria-hidden />
              <div>
                <strong>Common mistake</strong>
                <p>{lesson.mistake}</p>
              </div>
            </aside>
          </div>

          <div className={`lesson__complete ${done ? 'is-done' : ''}`}>
            <div>
              <strong>{done ? 'Nice work — lesson complete!' : 'Finished reading?'}</strong>
              <p>{done ? 'It is ticked off on your roadmap.' : 'Mark it complete to track your progress.'}</p>
            </div>
            <button
              type="button"
              className={done ? 'btn btn--secondary' : 'btn btn--gradient'}
              onClick={() => toggle(topicId)}
            >
              {done ? 'Mark as not done' : <><Check size={18} aria-hidden /> Mark complete</>}
            </button>
          </div>

          <nav className="pager" aria-label="Lessons">
            {prev ? (
              <Link to={`/learn/${prev.id}`} className="pager__link">
                <span><ArrowLeft size={14} aria-hidden /> Previous</span>
                <strong>{prev.title}</strong>
              </Link>
            ) : <span />}
            {next ? (
              <Link to={`/learn/${next.id}`} className="pager__link pager__link--next">
                <span>Next <ArrowRight size={14} aria-hidden /></span>
                <strong>{next.title}</strong>
              </Link>
            ) : (
              <Link to="/projects" className="pager__link pager__link--next">
                <span>All done! <ArrowRight size={14} aria-hidden /></span>
                <strong>Pick a project</strong>
              </Link>
            )}
          </nav>
        </article>

        <aside className="lesson__sidebar" aria-label={`${stage.title} lessons`}>
          <div className="card lesson__toc">
            <span className="lesson__toc-label">In this stage</span>
            <h2>{stage.title}</h2>
            <ol>
              {stage.topics.map((t) => (
                <li key={t.id}>
                  <Link
                    to={`/learn/${t.id}`}
                    className={`lesson__toc-link ${t.id === topicId ? 'is-current' : ''}`}
                    aria-current={t.id === topicId ? 'page' : undefined}
                  >
                    {isDone(t.id)
                      ? <CheckCircle2 size={18} className="lesson__toc-done" aria-label="Completed" />
                      : <Circle size={18} aria-hidden />}
                    {t.title}
                  </Link>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="btn btn--gradient btn--sm lesson__toc-quiz"
              onClick={() => openMentorChat(`I'm reading the "${topic.title}" lesson and I'm still a bit confused. Can you explain it in another way, with a small example?`)}
            >
              <Sparkles size={16} aria-hidden /> Still confused? Ask the mentor
            </button>
            <Link to="/practice" className="btn btn--secondary btn--sm lesson__toc-quiz">
              Test yourself with a quiz
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
