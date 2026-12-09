// Tutorials page: every video tutorial, grouped by subject, in the language you choose.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, SearchX } from 'lucide-react';

import { tutorialSubjects, totalVideos, VIDEO_LANGUAGES, videosIn } from '../data/tutorials.js';
import { useVideoLanguage } from '../hooks/useVideoLanguage.js';
import { LanguageTabs } from '../components/VideoTutorials.jsx';
import VideoPlayer from '../components/VideoPlayer.jsx';
import './Tutorials.css';

// How many videos each language has in total, e.g. { en: 30, ta: 31, hi: 31 }.
const countsByLanguage = Object.fromEntries(
  VIDEO_LANGUAGES.map((l) => [l.code, tutorialSubjects.reduce((n, s) => n + videosIn(s, l.code).length, 0)]),
);

export default function Tutorials() {
  const { lang, setLang } = useVideoLanguage();
  const [query, setQuery] = useState('');
  const language = VIDEO_LANGUAGES.find((l) => l.code === lang);

  // Keep a subject if its title matches the search, or if any of its videos do.
  const q = query.trim().toLowerCase();
  const visible = tutorialSubjects
    .map((subject) => {
      const all = videosIn(subject, lang);
      if (q === '' || subject.title.toLowerCase().includes(q)) return { subject, videos: all };
      return { subject, videos: all.filter((v) => `${v.title} ${v.channel}`.toLowerCase().includes(q)) };
    })
    .filter(({ subject, videos }) => videos.length > 0 || (q !== '' && subject.title.toLowerCase().includes(q)));
  const shown = visible.reduce((n, s) => n + s.videos.length, 0);

  return (
    <>
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Watch & learn</span>
          <h1>
            Video <span className="gradient-text">tutorials</span>
          </h1>
          <p>
            {totalVideos} free tutorials from popular teachers, in English, தமிழ் and हिन्दी.
            Learn each topic in the language you understand best.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="tutorials__toolbar">
            <LanguageTabs lang={lang} onChange={setLang} counts={countsByLanguage} label="Show videos in" />
            <label className="tutorials__search">
              <Search size={18} aria-hidden />
              <span className="sr-only">Search tutorials</span>
              <input
                type="search"
                className="input"
                placeholder="Search, e.g. React or CodeWithHarry"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>

          <p className="tutorials__count" aria-live="polite">
            Showing {shown} {language.english} {shown === 1 ? 'video' : 'videos'}
          </p>

          {visible.length === 0 && (
            <div className="tutorials__empty">
              <SearchX size={32} aria-hidden />
              <p>No {language.english} videos match “{query}”.</p>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          )}

          {visible.map(({ subject, videos }) => (
            <section key={subject.id} className="tutorials__subject" aria-labelledby={`subject-${subject.id}`}>
              <div className="tutorials__subject-head">
                <h2 id={`subject-${subject.id}`}>
                  <span aria-hidden>{subject.emoji}</span> {subject.title}
                </h2>
                {subject.topics && (
                  <Link to={`/learn/${subject.topics[0]}`} className="tutorials__lesson-link">
                    <BookOpen size={16} aria-hidden /> Read the lesson
                  </Link>
                )}
              </div>

              {videos.length === 0 ? (
                <p className="tutorials__none">No {language.english} video for this subject yet.</p>
              ) : (
                <ul className="tutorials__grid">
                  {videos.map((v) => (
                    <li key={v.id} className="card tutorials__card">
                      <VideoPlayer video={v} />
                      <strong>{v.title}</strong>
                      <span>{v.channel}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <p className="tutorials__credit">
            These videos are made by independent YouTube creators and play from YouTube.
            CodeNest is not connected to them. If a video helps you, like it and subscribe to say thanks!
          </p>
        </div>
      </section>
    </>
  );
}
