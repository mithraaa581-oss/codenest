// Practice page: pick a quiz from the list, then answer it one question at a time.
// Your best score for each quiz is remembered (see hooks/useQuizScores.js).
import { useState } from 'react';
import { ArrowRight, Keyboard, Trophy } from 'lucide-react';

import { quizzes } from '../data/quizzes.js';
import { saveQuizScore, useQuizScores } from '../hooks/useQuizScores.js';
import Quiz from '../components/Quiz.jsx';
import './Practice.css';

export default function Practice() {
  // null = show the list of quizzes; otherwise, the quiz being played.
  const [activeQuiz, setActiveQuiz] = useState(null);
  const scores = useQuizScores(); // { quizId: bestPercent }

  const attempted = Object.keys(scores).length;
  const average = attempted
    ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / attempted)
    : 0;

  return (
    <>
      <header className="page-header">
        <div className="container">
          <span className="eyebrow">Check your understanding</span>
          <h1>
            Practice <span className="gradient-text">quizzes</span>
          </h1>
          <p>
            Short quizzes with instant explanations. Wrong answers are fine: read the explanation,
            that is where the learning happens.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {activeQuiz ? (
            // `key` makes React start a fresh Quiz (fresh state) for each quiz id.
            <Quiz
              key={activeQuiz.id}
              quiz={activeQuiz}
              best={scores[activeQuiz.id]}
              onFinish={(percent) => saveQuizScore(activeQuiz.id, percent)}
              onExit={() => setActiveQuiz(null)}
            />
          ) : (
            <>
              <div className="practice__summary">
                <div className="practice__stat">
                  <Trophy size={20} aria-hidden />
                  <span>
                    <strong>{attempted}/{quizzes.length}</strong> quizzes attempted
                    {attempted > 0 && <> · average best score <strong>{average}%</strong></>}
                  </span>
                </div>
                <div className="practice__stat practice__stat--muted">
                  <Keyboard size={20} aria-hidden />
                  <span>Tip: answer with <kbd>1</kbd>–<kbd>4</kbd> and continue with <kbd>Enter</kbd></span>
                </div>
              </div>

              <div className="grid">
                {quizzes.map((quiz) => {
                  const best = scores[quiz.id];
                  return (
                    <article key={quiz.id} className="card card--hover quiz-card hue" style={{ '--hue': quiz.color }}>
                      <div className="quiz-card__top">
                        <span className={`badge badge--${quiz.level.toLowerCase()}`}>{quiz.level}</span>
                        {best !== undefined && (
                          <span className={`quiz-card__best ${best === 100 ? 'is-perfect' : ''}`}>
                            <Trophy size={13} aria-hidden /> Best {best}%
                          </span>
                        )}
                      </div>
                      <h2>{quiz.title}</h2>
                      <p>{quiz.description}</p>
                      <div className="quiz-card__footer">
                        <span className="quiz-card__count">{quiz.questions.length} questions</span>
                        <button type="button" className="btn btn--primary btn--sm" onClick={() => setActiveQuiz(quiz)}>
                          {best !== undefined ? 'Retry' : 'Start'} <ArrowRight size={16} aria-hidden />
                        </button>
                      </div>
                      {best !== undefined && (
                        <div className="quiz-card__bar" aria-hidden><span style={{ width: `${best}%` }} /></div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
