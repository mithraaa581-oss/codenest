// VideoTutorials: the "Watch a tutorial" box on a lesson page.
//
// It shows the videos for one subject (data/tutorials.js) in the learner's chosen language.
// The first video is ready to play; the others are listed underneath to switch to.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, PlayCircle, Video } from 'lucide-react';

import { VIDEO_LANGUAGES, videosIn } from '../data/tutorials.js';
import { useVideoLanguage } from '../hooks/useVideoLanguage.js';
import { useWatched } from '../hooks/useWatched.js';
import VideoPlayer from './VideoPlayer.jsx';
import './VideoTutorials.css';

// The row of language buttons, also used on the Tutorials page.
// `counts` is optional: { en: 2, ta: 1 } shows how many videos each language has.
export function LanguageTabs({ lang, onChange, counts, label = 'Video language' }) {
  return (
    <div className="lang-tabs" role="group" aria-label={label}>
      {VIDEO_LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code} // tells screen readers to pronounce தமிழ் / हिन्दी correctly
          className={`lang-tabs__btn ${lang === l.code ? 'is-active' : ''}`}
          aria-pressed={lang === l.code}
          onClick={() => onChange(l.code)}
          title={l.english}
        >
          {l.native}
          {counts && <span className="lang-tabs__count">{counts[l.code] ?? 0}</span>}
        </button>
      ))}
    </div>
  );
}

export default function VideoTutorials({ subject }) {
  const { lang, setLang } = useVideoLanguage();
  const [chosenId, setChosenId] = useState(null);
  const { isDone } = useWatched();

  if (!subject) return null;

  const videos = videosIn(subject, lang);
  // If the chosen video is not in this language's list (e.g. you switched language), use the first one.
  const current = videos.find((v) => v.id === chosenId) ?? videos[0];
  const counts = Object.fromEntries(VIDEO_LANGUAGES.map((l) => [l.code, videosIn(subject, l.code).length]));
  const language = VIDEO_LANGUAGES.find((l) => l.code === lang);

  return (
    <section aria-labelledby="videos" className="card video-tutorials">
      <div className="video-tutorials__head">
        <h2 id="videos"><Video size={22} aria-hidden /> Watch a tutorial</h2>
        <LanguageTabs lang={lang} onChange={setLang} counts={counts} />
      </div>

      {current ? (
        <>
          {/* `key` gives each video a fresh player, so switching videos shows its thumbnail again. */}
          <VideoPlayer key={current.id} video={current} />
          <p className="video-tutorials__now">
            <strong>{current.title}</strong>
            <span>{current.channel} · {current.length}</span>
          </p>

          {videos.length > 1 && (
            <ul className="video-tutorials__list" aria-label="More videos">
              {videos.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    className={`video-tutorials__item ${v.id === current.id ? 'is-current' : ''}`}
                    aria-current={v.id === current.id ? 'true' : undefined}
                    onClick={() => setChosenId(v.id)}
                  >
                    {isDone(v.id)
                      ? <CheckCircle2 size={18} className="video-tutorials__done" aria-label="Watched" />
                      : <PlayCircle size={18} aria-hidden />}
                    <span>{v.title}</span>
                    <small>{v.channel} · {v.length}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <div className="video-tutorials__empty">
          <p>No {language.english} video for this topic yet.</p>
          {counts.en > 0 && lang !== 'en' && (
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => setLang('en')}>
              Show English videos
            </button>
          )}
        </div>
      )}

      <p className="video-tutorials__credit">
        Free videos from YouTube creators: all credit to the channels named.{' '}
        <Link to="/tutorials">All tutorials <ArrowRight size={13} aria-hidden /></Link>
      </p>
    </section>
  );
}
