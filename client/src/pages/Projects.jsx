// Projects page: project ideas you can search and filter by difficulty.
import { useState } from 'react';
import { Clock, ListChecks, Search, SearchX } from 'lucide-react';

import { projects } from '../data/projects.js';
import './Projects.css';

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function Projects() {
  const [level, setLevel] = useState('All');
  const [query, setQuery] = useState('');

  // "Derived" data: computed from state on every render, so it is never out of date.
  const q = query.trim().toLowerCase();
  const visible = projects.filter((p) => {
    const matchesLevel = level === 'All' || p.level === level;
    const text = [p.title, p.description, ...p.skills].join(' ').toLowerCase();
    return matchesLevel && (q === '' || text.includes(q));
  });

  return (
    <>
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Learn by building</span>
          <h1>
            Portfolio <span className="gradient-text">projects</span>
          </h1>
          <p>
            Building is how knowledge turns into skill. Each project tells you which roadmap
            stage to finish first, and breaks the work into steps.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="toolbar">
            <label className="search">
              <Search size={18} aria-hidden />
              <span className="sr-only">Search projects</span>
              <input
                type="search"
                className="input"
                placeholder="Search by name or skill, e.g. React"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="filters" role="group" aria-label="Filter by difficulty">
              {levels.map((l) => (
                <button
                  key={l}
                  type="button"
                  className={`filters__btn ${level === l ? 'is-active' : ''}`}
                  aria-pressed={level === l}
                  onClick={() => setLevel(l)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <p className="results-count" aria-live="polite">
            Showing {visible.length} of {projects.length} projects
          </p>

          {visible.length === 0 && (
            <div className="empty">
              <SearchX size={32} aria-hidden />
              <p>No projects match “{query}”. Try another skill or clear the filters.</p>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => { setQuery(''); setLevel('All'); }}>
                Clear filters
              </button>
            </div>
          )}

          <div className="grid">
            {visible.map((project) => (
              <article key={project.id} className="card card--hover project">
                <div className="project__meta">
                  <span className={`badge badge--${project.level.toLowerCase()}`}>{project.level}</span>
                  <span className="project__hours">
                    <Clock size={14} aria-hidden /> ~{project.hours} hours
                  </span>
                </div>

                <h2>{project.title}</h2>
                <p>{project.description}</p>

                <p className="project__stage">
                  After: <strong>{project.stage}</strong>
                </p>

                <ul className="project__skills" aria-label="Skills practised">
                  {project.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>

                <details className="project__steps">
                  <summary>
                    <ListChecks size={16} aria-hidden /> Steps ({project.steps.length})
                  </summary>
                  <ol>
                    {project.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </details>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
