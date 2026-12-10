// Tutorials page: every video tutorial, grouped by subject, in the language you choose.
//
// On top of the plain list it keeps track of what you watch (hooks/useWatched.js):
//   • "Picked for you"     – a video for your next unfinished roadmap lesson
//   • "Continue watching"  – videos you started but did not finish, newest first
//   • a "3 of 6 watched" bar on every subject, and a Watched badge on every video
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Circle, History, Search, SearchX, Sparkles } from 'lucide-react';

import { tutorialSubjects, totalVideos, VIDEO_LANGUAGES, videosIn, subjectForTopic, findVideo } from '../data/tutorials.js';
import { allTopics } from '../data/roadmap.js';
import { useVideoLanguage } from '../hooks/useVideoLanguage.js';
import { useProgress } from '../hooks/useProgress.js';
import { setWatched, useWatched } from '../hooks/useWatched.js';
import { LanguageTabs } from '../components/VideoTutorials.jsx';
import VideoPlayer from '../components/VideoPlayer.jsx';
import './Tutorials.css';

// How many videos each language has in total, e.g. { en: 30, ta: 31, hi: 31 }.
const countsByLanguage = Object.fromEntries(
  VIDEO_LANGUAGES.map((l) => [l.code, tutorialSubjects.reduce((n, s) => n + videosIn(s, l.code).length, 0)]),
);

const CONTINUE_LIMIT = 3; // how many half-watched videos to show at the top

// Choose one video to recommend. We walk the roadmap in order and stop at the first
// unfinished lesson that has a video you have not watched yet (in your language).
// A video you already started wins over a new one, so you can finish it.
function pickForYou(lang, isTopicDone, watched) {
  for (const topic of allTopics) {
    if (isTopicDone(topic.id)) continue;
    const subject = subjectForTopic(topic.id);
    if (!subject) continue;
    const unwatched = videosIn(subject, lang).filter((v) => !watched[v.id]?.done);
    if (unwatched.length === 0) continue;
    const video = unwatched.find((v) => watched[v.id]) ?? unwatched[0];
    return { video, subject, topic };
  }
  // Every lesson done (well done!): suggest any video you have not watched yet.
  for (const subject of tutorialSubjects) {
    const video = videosIn(subject, lang).find((v) => !watched[v.id]?.done);
    if (video) return { video, subject, topic: null };
  }
  return null;
}

// One video in a grid: the player, its title, and a "mark as watched" switch.
function VideoCard({ video, done, extra }) {
  return (
    <li className="card tutorials__card">
      <VideoPlayer video={video} />
      <strong>{video.title}</strong>
      <span>{video.channel}{extra && ` · ${extra}`}</span>
      <WatchedButton video={video} done={done} />
    </li>
  );
}

function WatchedButton({ video, done }) {
  return (
    <button
      type="button"
      className={`tutorials__watched-btn ${done ? 'is-done' : ''}`}
      aria-pressed={done}
      onClick={() => setWatched(video.id, !done)}
    >
      {done ? <Check size={16} aria-hidden /> : <Circle size={16} aria-hidden />}
      {done ? 'Watched' : 'Mark as watched'}
    </button>
  );
}

export default function Tutorials() {
  const { lang, setLang } = useVideoLanguage();
  const { isDone: isTopicDone } = useProgress();
  const { all: watched, isDone } = useWatched();
  const [query, setQuery] = useState('');
  const language = VIDEO_LANGUAGES.find((l) => l.code === lang);

  const picked = pickForYou(lang, isTopicDone, watched);

  // Started but not finished, most recent first. These can be in any language.
  const inProgress = Object.entries(watched)
    .filter(([id, r]) => !r.done && id !== picked?.video.id)
    .sort(([, a], [, b]) => b.at - a.at)
    .map(([id]) => findVideo(id))
    .filter(Boolean) // skip ids of videos that were removed from tutorials.js
    .slice(0, CONTINUE_LIMIT);

  const watchedCount = Object.keys(watched).filter((id) => watched[id].done && findVideo(id)).length;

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
          {watchedCount > 0 && (
            <p className="tutorials__stat">
              <Check size={16} aria-hidden /> You have watched {watchedCount} of {totalVideos} videos
            </p>
          )}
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

          {/* While searching, only the results matter, so the two "for you" rows step aside. */}
          {q === '' && picked && (
            <section className="card tutorials__picked" aria-labelledby="picked-title">
              {/* `key` gives a fresh player when the pick changes (e.g. you switched language). */}
              <VideoPlayer key={picked.video.id} video={picked.video} />
              <div className="tutorials__picked-text">
                <span className="tutorials__picked-label">
                  <Sparkles size={16} aria-hidden /> Picked for you
                </span>
                <h2 id="picked-title">{picked.video.title}</h2>
                <p className="tutorials__picked-meta">{picked.video.channel} · {picked.video.length}</p>
                <p>
                  {picked.topic
                    ? <>Your next roadmap lesson is <strong>{picked.topic.title}</strong>. This video teaches it.</>
                    : <>You have finished the roadmap! Here is a video you have not watched yet.</>}
                </p>
                <div className="tutorials__picked-actions">
                  {picked.topic && (
                    <Link to={`/learn/${picked.topic.id}`} className="btn btn--secondary btn--sm">
                      <BookOpen size={16} aria-hidden /> Read the lesson
                    </Link>
                  )}
                  <WatchedButton video={picked.video} done={isDone(picked.video.id)} />
                </div>
              </div>
            </section>
          )}

          {q === '' && inProgress.length > 0 && (
            <section className="tutorials__subject" aria-labelledby="continue-title">
              <div className="tutorials__subject-head">
                <h2 id="continue-title">
                  <History size={22} aria-hidden /> Continue watching
                </h2>
              </div>
              <ul className="tutorials__grid">
                {inProgress.map(({ video, subject }) => (
                  <VideoCard key={video.id} video={video} done={false} extra={subject.title} />
                ))}
              </ul>
            </section>
          )}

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

          {visible.map(({ subject, videos }) => {
            const all = videosIn(subject, lang);
            const doneHere = all.filter((v) => isDone(v.id)).length;
            return (
              <section key={subject.id} className="tutorials__subject" aria-labelledby={`subject-${subject.id}`}>
                <div className="tutorials__subject-head">
                  <h2 id={`subject-${subject.id}`}>
                    <span aria-hidden>{subject.emoji}</span> {subject.title}
                  </h2>
                  {all.length > 0 && (
                    <span className="tutorials__subject-progress">
                      <span className="tutorials__bar" aria-hidden>
                        <span style={{ width: `${(doneHere / all.length) * 100}%` }} />
                      </span>
                      {doneHere} of {all.length} watched
                    </span>
                  )}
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
                      <VideoCard key={v.id} video={v} done={isDone(v.id)} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}

          <p className="tutorials__credit">
            These videos are made by independent YouTube creators and play from YouTube.
            CodeNest is not connected to them. If a video helps you, like it and subscribe to say thanks!
          </p>
        </div>
      </section>
    </>
  );
}
