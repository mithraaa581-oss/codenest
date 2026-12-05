// Roadmap page: every stage and topic on a colourful timeline, with progress tracking.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronDown, Clock, Code, PartyPopper, RotateCcw,
} from 'lucide-react';

import { roadmap, totalTopics } from '../data/roadmap.js';
import { lessons } from '../data/lessons.js';
import { stageIcons } from '../data/stageIcons.js';
import { useProgress } from '../hooks/useProgress.js';
import ProgressRing from '../components/ProgressRing.jsx';
import './Roadmap.css';


export default function Roadmap() {
  const { completed, isDone, toggle, reset, doneCount, nextTopic } = useProgress();
  // Stages that are collapsed (closed). All open by default.
  const [collapsed, setCollapsed] = useState([]);

  const percent = Math.round((doneCount / totalTopics) * 100);
  const totalWeeks = roadmap.reduce((sum, s) => sum + s.weeks, 0);
  const stagesDone = roadmap.filter((s) => s.topics.every((t) => isDone(t.id))).length;

  const toggleStage = (id) =>
    setCollapsed((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleReset = () => {
    if (window.confirm('Clear all your roadmap progress?')) reset();
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Your learning path</span>
          <h1>
            The Full-Stack <span className="gradient-text">Roadmap</span>
          </h1>
          <p>
            {roadmap.length} stages, {totalTopics} lessons, about {totalWeeks} weeks at a few hours a day.
            Open any topic to read the lesson, then tick it off.
          </p>
        </div>
      </header>

      <section className="section roadmap-section">
        <div className="container roadmap">
          {/* ---- Progress dashboard ---- */}
          <div className="card roadmap__dashboard">
            <ProgressRing percent={percent} size={112} label="Roadmap progress" />

            <dl className="roadmap__stats">
              <div><dt>Lessons done</dt><dd>{doneCount}<small>/{totalTopics}</small></dd></div>
              <div><dt>Stages done</dt><dd>{stagesDone}<small>/{roadmap.length}</small></dd></div>
              <div><dt>Time left</dt><dd>~{Math.ceil(totalWeeks * (1 - doneCount / totalTopics))}<small> wks</small></dd></div>
            </dl>

            <div className="roadmap__next">
              {nextTopic ? (
                <>
                  <span className="roadmap__next-label">Next up</span>
                  <strong>{nextTopic.title}</strong>
                  <span className="roadmap__next-stage">{nextTopic.stage.title}</span>
                  <Link to={`/learn/${nextTopic.id}`} className="btn btn--gradient btn--sm">
                    {doneCount === 0 ? 'Start learning' : 'Continue'} <ArrowRight size={16} aria-hidden />
                  </Link>
                </>
              ) : (
                <>
                  <PartyPopper size={28} className="roadmap__party" aria-hidden />
                  <strong>Roadmap complete!</strong>
                  <Link to="/projects" className="btn btn--gradient btn--sm">Build a project</Link>
                </>
              )}
              {completed.length > 0 && (
                <button type="button" className="roadmap__reset" onClick={handleReset}>
                  <RotateCcw size={13} aria-hidden /> Reset
                </button>
              )}
            </div>
          </div>

          {/* ---- Timeline of stages ---- */}
          <ol className="timeline">
            {roadmap.map((stage, index) => {
              const Icon = stageIcons[stage.icon] ?? Code;
              const stageDone = stage.topics.filter((t) => isDone(t.id)).length;
              const stagePercent = Math.round((stageDone / stage.topics.length) * 100);
              const finished = stageDone === stage.topics.length;
              const open = !collapsed.includes(stage.id);
              const panelId = `stage-panel-${stage.id}`;

              return (
                <li
                  key={stage.id}
                  id={stage.id}
                  className={`timeline__item hue ${finished ? 'is-done' : ''}`}
                  style={{ '--hue': stage.color }}
                >
                  <span className="timeline__marker" aria-hidden>
                    <Icon size={20} />
                  </span>

                  <div className="card stage">
                    <button
                      type="button"
                      className="stage__header"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggleStage(stage.id)}
                    >
                      <span className="stage__heading">
                        <span className="stage__step">
                          Stage {index + 1} · ~{stage.weeks} weeks {finished && '· ✓ Complete'}
                        </span>
                        <span className="stage__title">{stage.title}</span>
                        <span className="stage__summary">{stage.summary}</span>
                      </span>
                      <span className="stage__side">
                        <span className="stage__count">{stageDone}/{stage.topics.length}</span>
                        <ChevronDown size={20} className={`stage__chevron ${open ? 'is-open' : ''}`} aria-hidden />
                      </span>
                    </button>

                    <div className="stage__bar" aria-hidden>
                      <span style={{ width: `${stagePercent}%` }} />
                    </div>

                    {open && (
                      <ul id={panelId} className="stage__topics">
                        {stage.topics.map((topic) => (
                          <li key={topic.id} className={`topic ${isDone(topic.id) ? 'is-done' : ''}`}>
                            <input
                              type="checkbox"
                              id={`chk-${topic.id}`}
                              checked={isDone(topic.id)}
                              onChange={() => toggle(topic.id)}
                              aria-label={`Mark "${topic.title}" as done`}
                            />
                            <Link to={`/learn/${topic.id}`} className="topic__link">
                              <span className="topic__title">{topic.title}</span>
                              <span className="topic__detail">{topic.detail}</span>
                            </Link>
                            <span className="topic__meta">
                              <Clock size={13} aria-hidden /> {lessons[topic.id]?.minutes ?? 20}m
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
