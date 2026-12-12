// Profile page: your details, stats, streak, activity calendar, achievements and progress.
// All data comes from the shared stores in src/hooks, so it is always up to date.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, CalendarDays, Camera, Check, Dumbbell, Flag, Flame, Footprints, GraduationCap, Lock, Mountain,
  Pencil, Star, Target, Trash2, Trophy, UserRound, X, Zap,
} from 'lucide-react';

import { roadmap, totalTopics } from '../data/roadmap.js';
import { quizzes } from '../data/quizzes.js';
import { achievements } from '../data/achievements.js';
import { progressStore, useProgress } from '../hooks/useProgress.js';
import { quizScoresStore, useQuizScores } from '../hooks/useQuizScores.js';
import { activityStore, bestStreak, currentStreak, dayKey, useActivity } from '../hooks/useActivity.js';
import { AVATAR_COLORS, GOALS, profileStore, useProfile } from '../hooks/useProfile.js';
import Avatar from '../components/Avatar.jsx';
import AccountCard from '../components/AccountCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import PhotoPicker from '../components/PhotoPicker.jsx';
import { resizeToSquare, validateImage } from '../utils/image.js';
import ProgressRing from '../components/ProgressRing.jsx';
import './Profile.css';

const achievementIcons = { UserRound, Footprints, BookOpen, Flag, Mountain, GraduationCap, Dumbbell, Star, Trophy, Flame, Zap };
const WEEKS = 18; // how many weeks the activity calendar shows

// Builds the calendar grid: one column per week, one row per weekday (Sun → Sat).
function buildCalendar(log) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - (WEEKS - 1) * 7 - today.getDay()); // a Sunday
  const weeks = [];
  for (let w = 0; w < WEEKS; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const key = dayKey(date);
      days.push({ key, date, count: log[key] ?? 0, future: date > today });
    }
    weeks.push(days);
  }
  return weeks;
}

const level = (count) => (count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4);

export default function Profile() {
  const { profile, update, ensureJoined } = useProfile();
  const { isDone, doneCount, nextTopic } = useProgress();
  const scores = useQuizScores();
  const activity = useActivity();
  const { loggedIn } = useAuth();
  const [editing, setEditing] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const photoInput = useRef(null); // the hidden file input behind the header's camera button

  // Quick photo change straight from the header's camera button.
  const changePhoto = async (file) => {
    const problem = validateImage(file);
    if (problem) return setPhotoError(problem);
    try {
      update({ photo: await resizeToSquare(file) });
      setPhotoError('');
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      photoInput.current.value = ''; // allow choosing the same file again
    }
  };

  // Remember when this learner first opened their profile.
  useEffect(ensureJoined, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Stats (all derived from the stores) ----
  const percent = Math.round((doneCount / totalTopics) * 100);
  const stagesDone = roadmap.filter((s) => s.topics.every((t) => isDone(t.id))).length;
  const quizIds = Object.keys(scores);
  const quizAverage = quizIds.length ? Math.round(quizIds.reduce((n, id) => n + scores[id], 0) / quizIds.length) : 0;
  const streak = currentStreak(activity);
  const longest = bestStreak(activity);

  // Active days this week (Monday → today), compared with the weekly goal.
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const activeThisWeek = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return activity[dayKey(d)] > 0;
  });
  const weekCount = activeThisWeek.filter(Boolean).length;

  const stats = {
    hasName: profile.name.trim() !== '',
    lessons: doneCount,
    stagesDone,
    quizzesTaken: quizIds.length,
    perfectQuizzes: quizIds.filter((id) => scores[id] === 100).length,
    bestStreak: longest,
  };
  const unlocked = achievements.filter((a) => a.test(stats));

  const calendar = buildCalendar(activity);
  const activeDays = Object.values(activity).filter((n) => n > 0).length;

  const joined = profile.joined
    ? new Date(`${profile.joined}T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : 'today';

  const resetEverything = () => {
    if (!window.confirm('Delete your profile, progress, quiz scores and activity? This cannot be undone.')) return;
    [progressStore, quizScoresStore, activityStore, profileStore].forEach((store) => store.reset());
    setEditing(false);
  };

  return (
    <>
      {/* ---------- Header ---------- */}
      <header className="page-header profile-header">
        <div className="container profile-header__inner">
          <div className="profile-header__avatar" style={{ '--ring': profile.color }}>
            <Avatar name={profile.name} color={profile.color} photo={profile.photo} size={112} />
            <button
              type="button"
              className="profile-header__camera"
              onClick={() => photoInput.current.click()}
              aria-label={profile.photo ? 'Change profile photo' : 'Add a profile photo'}
              title={profile.photo ? 'Change photo' : 'Add a photo'}
            >
              <Camera size={18} aria-hidden />
            </button>
            <input
              ref={photoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              hidden
              onChange={(e) => changePhoto(e.target.files[0])}
            />
          </div>
          <div className="profile-header__text">
            <span className="eyebrow">My profile</span>
            <h1>{profile.name || 'Welcome, learner!'}</h1>
            <p>{profile.headline}</p>
            {photoError && <p className="profile-header__error" role="alert">{photoError}</p>}
            <ul className="profile-header__meta">
              <li><Target size={15} aria-hidden /> {profile.goal}</li>
              <li><CalendarDays size={15} aria-hidden /> Learning since {joined}</li>
              <li><Trophy size={15} aria-hidden /> {unlocked.length} of {achievements.length} badges</li>
            </ul>
          </div>
          {!editing && (
            <button type="button" className="btn btn--ghost profile-header__edit" onClick={() => setEditing(true)}>
              <Pencil size={16} aria-hidden /> Edit profile
            </button>
          )}
        </div>
      </header>

      <div className="container profile fade-up">
        {editing ? (
          <ProfileForm
            profile={profile}
            loggedIn={loggedIn}
            onSave={(changes) => { update(changes); setEditing(false); }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          (profile.bio || !profile.name) && (
            <section className="card profile__bio">
              {profile.bio ? (
                <p>{profile.bio}</p>
              ) : (
                <p>
                  Make this page yours: add your name, a short bio and your learning goal.{' '}
                  <button type="button" className="link-btn" onClick={() => setEditing(true)}>Set up my profile →</button>
                </p>
              )}
            </section>
          )
        )}

        {/* ---------- Account: log in to save progress, or your account details ---------- */}
        <AccountCard />

        {/* ---------- Stat cards ---------- */}
        <section className="profile__stats" aria-label="Your statistics">
          <div className="card stat stat--ring">
            <ProgressRing percent={percent} size={84} stroke={9} label="Roadmap progress" />
            <div>
              <span className="stat__label">Roadmap</span>
              <strong className="stat__value">{doneCount}<small>/{totalTopics} lessons</small></strong>
            </div>
          </div>
          <div className="card stat hue" style={{ '--hue': '#0f766e' }}>
            <span className="icon-box"><Flag size={20} aria-hidden /></span>
            <span className="stat__label">Stages completed</span>
            <strong className="stat__value">{stagesDone}<small>/{roadmap.length}</small></strong>
          </div>
          <div className="card stat hue" style={{ '--hue': '#be185d' }}>
            <span className="icon-box"><Dumbbell size={20} aria-hidden /></span>
            <span className="stat__label">Quiz average</span>
            <strong className="stat__value">{quizIds.length ? `${quizAverage}%` : '—'}<small> {quizIds.length}/{quizzes.length} taken</small></strong>
          </div>
          <div className={`card stat hue ${streak > 0 ? 'stat--hot' : ''}`} style={{ '--hue': '#ea580c' }}>
            <span className="icon-box"><Flame size={20} aria-hidden /></span>
            <span className="stat__label">Current streak</span>
            <strong className="stat__value">{streak}<small> day{streak === 1 ? '' : 's'} · best {longest}</small></strong>
          </div>
        </section>

        <div className="profile__grid">
          {/* ---------- Weekly goal ---------- */}
          <section className="card profile__week" aria-labelledby="week-title">
            <div className="profile__section-head">
              <h2 id="week-title">This week</h2>
              <span className={weekCount >= profile.weeklyGoal ? 'badge badge--beginner' : 'badge'}>
                {weekCount}/{profile.weeklyGoal} days {weekCount >= profile.weeklyGoal && '🎉'}
              </span>
            </div>
            <ol className="week">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((label, i) => (
                <li key={i} className={activeThisWeek[i] ? 'is-active' : ''}>
                  <span className="week__dot">{activeThisWeek[i] && <Check size={16} aria-hidden />}</span>
                  <span className="week__label">{label}</span>
                </li>
              ))}
            </ol>
            <p className="profile__muted">
              Your goal: learn on <strong>{profile.weeklyGoal}</strong> day{profile.weeklyGoal === 1 ? '' : 's'} a week.
              Completing a lesson or quiz counts.
            </p>
            {nextTopic && (
              <Link to={`/learn/${nextTopic.id}`} className="btn btn--gradient btn--sm">
                Next lesson: {nextTopic.title}
              </Link>
            )}
          </section>

          {/* ---------- Activity calendar ---------- */}
          <section className="card profile__activity" aria-labelledby="activity-title">
            <div className="profile__section-head">
              <h2 id="activity-title">Activity</h2>
              <span className="profile__muted">{activeDays} active day{activeDays === 1 ? '' : 's'}</span>
            </div>
            <div className="heatmap" role="img" aria-label={`Activity calendar for the last ${WEEKS} weeks`}>
              {calendar.map((week, w) => (
                <div key={w} className="heatmap__week">
                  {week.map((day) => (
                    <span
                      key={day.key}
                      className={`heatmap__day lvl-${level(day.count)} ${day.future ? 'is-future' : ''}`}
                      title={day.future ? '' : `${day.date.toLocaleDateString()}: ${day.count} activit${day.count === 1 ? 'y' : 'ies'}`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="heatmap__legend" aria-hidden>
              Less
              {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`heatmap__day lvl-${l}`} />)}
              More
            </div>
          </section>
        </div>

        {/* ---------- Stage progress ---------- */}
        <section className="card profile__stages" aria-labelledby="stages-title">
          <div className="profile__section-head">
            <h2 id="stages-title">Progress by stage</h2>
            <Link to="/roadmap" className="profile__link">Open roadmap →</Link>
          </div>
          <ul>
            {roadmap.map((stage) => {
              const n = stage.topics.filter((t) => isDone(t.id)).length;
              const p = Math.round((n / stage.topics.length) * 100);
              return (
                <li key={stage.id} className="hue" style={{ '--hue': stage.color }}>
                  <Link to={`/roadmap#${stage.id}`} className="stage-row">
                    <span className="stage-row__name">{stage.title}</span>
                    <span className="stage-row__bar"><span style={{ width: `${p}%` }} /></span>
                    <span className="stage-row__num">{n}/{stage.topics.length}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Achievements ---------- */}
        <section aria-labelledby="badges-title" className="profile__badges">
          <div className="profile__section-head">
            <h2 id="badges-title">Achievements</h2>
            <span className="profile__muted">{unlocked.length} of {achievements.length} unlocked</span>
          </div>
          <ul className="badges">
            {achievements.map((a) => {
              const Icon = achievementIcons[a.icon] ?? Star;
              const got = unlocked.includes(a);
              return (
                <li key={a.id} className={`badge-card hue ${got ? 'is-unlocked' : ''}`} style={{ '--hue': a.color }}>
                  <span className="badge-card__icon">
                    {got ? <Icon size={24} aria-hidden /> : <Lock size={20} aria-hidden />}
                  </span>
                  <strong>{a.title}</strong>
                  <span>{a.text}</span>
                  <span className="sr-only">{got ? 'Unlocked' : 'Locked'}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Quiz scores ---------- */}
        <section className="card profile__quizzes" aria-labelledby="quiz-title">
          <div className="profile__section-head">
            <h2 id="quiz-title">Quiz best scores</h2>
            <Link to="/practice" className="profile__link">Practise →</Link>
          </div>
          <ul>
            {quizzes.map((q) => (
              <li key={q.id} className="hue" style={{ '--hue': q.color }}>
                <span className="stage-row">
                  <span className="stage-row__name">{q.title}</span>
                  <span className="stage-row__bar"><span style={{ width: `${scores[q.id] ?? 0}%` }} /></span>
                  <span className="stage-row__num">{scores[q.id] !== undefined ? `${scores[q.id]}%` : '—'}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Danger zone ---------- */}
        <section className="profile__danger" aria-labelledby="danger-title">
          <div>
            <h2 id="danger-title">Reset everything</h2>
            <p className="profile__muted">
              {loggedIn
                ? 'Deletes your progress, scores, streak and profile, here and in your account. This cannot be undone.'
                : 'Your data is stored only in this browser. Resetting deletes it permanently.'}
            </p>
          </div>
          <button type="button" className="btn btn--danger btn--sm" onClick={resetEverything}>
            <Trash2 size={16} aria-hidden /> Delete my data
          </button>
        </section>
      </div>
    </>
  );
}

// ---------- Edit form ----------
// The form edits a "draft" copy; nothing is saved until you press Save.
function ProfileForm({ profile, loggedIn, onSave, onCancel }) {
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState('');

  const set = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const name = draft.name.trim();
    if (!name) return setError('Please enter your name.');
    onSave({
      name,
      headline: draft.headline.trim() || 'Aspiring full-stack developer',
      bio: draft.bio.trim(),
      goal: draft.goal,
      weeklyGoal: Number(draft.weeklyGoal),
      color: draft.color,
      photo: draft.photo,
    });
  };

  return (
    <form className="card profile-form" onSubmit={submit} noValidate>
      <div className="profile-form__head">
        <h2>Edit profile</h2>
        <p className="profile__muted">{loggedIn ? 'Saved to your account.' : 'Saved in this browser only.'}</p>
      </div>

      <PhotoPicker
        name={draft.name}
        color={draft.color}
        photo={draft.photo}
        onChange={(photo) => setDraft((d) => ({ ...d, photo }))}
      />

      <div className="profile-form__grid">
        <div className="field">
          <label htmlFor="pf-name">Name <span aria-hidden>*</span></label>
          <input
            id="pf-name"
            className="input"
            value={draft.name}
            onChange={(e) => { set('name')(e); setError(''); }}
            maxLength={40}
            autoComplete="name"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'pf-name-error' : undefined}
            autoFocus
          />
          {error && <span id="pf-name-error" className="field__error">{error}</span>}
        </div>

        <div className="field">
          <label htmlFor="pf-headline">Headline</label>
          <input id="pf-headline" className="input" value={draft.headline} onChange={set('headline')} maxLength={60} />
        </div>

        <div className="field">
          <label htmlFor="pf-goal">Main goal</label>
          <select id="pf-goal" className="input" value={draft.goal} onChange={set('goal')}>
            {GOALS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>

        <div className="field">
          <label htmlFor="pf-week">
            Days per week I want to learn: <strong>{draft.weeklyGoal}</strong>
          </label>
          <input id="pf-week" type="range" min={1} max={7} value={draft.weeklyGoal} onChange={set('weeklyGoal')} />
        </div>

        <div className="field field--full">
          <label htmlFor="pf-bio">About me</label>
          <textarea
            id="pf-bio"
            className="input"
            rows={3}
            maxLength={280}
            value={draft.bio}
            onChange={set('bio')}
            placeholder="Why are you learning to code? What do you want to build?"
          />
          <span className="field__hint">{draft.bio.length}/280</span>
        </div>

        <fieldset className="field field--full swatches">
          <legend>Avatar colour <span className="profile__muted">(used when there is no photo)</span></legend>
          {AVATAR_COLORS.map((c) => (
            <label key={c} className="swatch" style={{ '--c': c }}>
              <input type="radio" name="color" value={c} checked={draft.color === c} onChange={set('color')} />
              <span className="sr-only">{c}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="profile-form__actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          <X size={16} aria-hidden /> Cancel
        </button>
        <button type="submit" className="btn btn--gradient">
          <Check size={16} aria-hidden /> Save profile
        </button>
      </div>
    </form>
  );
}
