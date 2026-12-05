// Quiz: plays through one quiz's questions, then shows the score and a review.
// Keyboard: 1–4 (or A–D) picks an answer, Enter goes to the next question.
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CircleCheck, CircleX, RotateCcw, Trophy } from 'lucide-react';

import ProgressRing from './ProgressRing.jsx';
import './Quiz.css';

export default function Quiz({ quiz, best, onFinish, onExit }) {
  const [current, setCurrent] = useState(0);   // index of the question on screen
  const [answers, setAnswers] = useState([]);  // the option chosen for each question
  const [finished, setFinished] = useState(false);

  const total = quiz.questions.length;
  const question = quiz.questions[current];
  const selected = answers[current] ?? null;
  const answered = selected !== null;
  const isLast = current === total - 1;
  // Score is "derived": counted from the answers instead of stored separately.
  const score = answers.filter((a, i) => a === quiz.questions[i].answer).length;

  const choose = (index) => {
    if (answered) return; // lock the answer once chosen
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = index;
      return next;
    });
  };

  const next = () => {
    if (!answered) return;
    if (isLast) {
      setFinished(true);
      onFinish?.(Math.round((score / total) * 100));
    } else {
      setCurrent((c) => c + 1);
    }
  };

  const restart = () => {
    setCurrent(0);
    setAnswers([]);
    setFinished(false);
  };

  // Keyboard shortcuts. The effect re-subscribes when the values it uses change.
  useEffect(() => {
    if (finished) return;
    const onKey = (e) => {
      if (e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const index = '1234'.indexOf(key) !== -1 ? '1234'.indexOf(key) : 'abcd'.indexOf(key);
      if (index !== -1 && index < question.options.length) {
        e.preventDefault();
        choose(index);
      } else if (key === 'enter' && answered && !e.target.closest('button')) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (finished) {
    const percent = Math.round((score / total) * 100);
    const newBest = best === undefined || percent > best;
    const message =
      percent === 100 ? 'Perfect score, brilliant!' :
      percent >= 60 ? 'Nice work! Review the ones you missed below.' :
      'Good effort. Revisit the lessons, then try again.';

    return (
      <div className="quiz-result fade-up">
        <div className="card quiz quiz--result">
          <ProgressRing percent={percent} size={132} label="Quiz score" />
          <h2>{quiz.title} complete</h2>
          <p className="quiz__score">{score} of {total} correct</p>
          {newBest && percent > 0 && (
            <span className="badge badge--beginner"><Trophy size={13} aria-hidden /> New best score!</span>
          )}
          <p className="quiz__message">{message}</p>
          <div className="quiz__actions">
            <button type="button" className="btn btn--secondary" onClick={onExit}>
              <ArrowLeft size={16} aria-hidden /> All quizzes
            </button>
            <button type="button" className="btn btn--gradient" onClick={restart}>
              <RotateCcw size={16} aria-hidden /> Try again
            </button>
          </div>
        </div>

        <h3 className="quiz-review__title">Review your answers</h3>
        <ol className="quiz-review">
          {quiz.questions.map((q, i) => {
            const correct = answers[i] === q.answer;
            return (
              <li key={q.question} className={`card quiz-review__item ${correct ? 'is-correct' : 'is-wrong'}`}>
                <div className="quiz-review__q">
                  {correct
                    ? <CircleCheck size={20} aria-label="Correct" />
                    : <CircleX size={20} aria-label="Incorrect" />}
                  <strong>{q.question}</strong>
                </div>
                {!correct && <p className="quiz-review__yours">Your answer: {q.options[answers[i]]}</p>}
                <p className="quiz-review__right">Correct answer: <strong>{q.options[q.answer]}</strong></p>
                <p className="quiz-review__why">{q.explanation}</p>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  // Pick the right CSS class for each option once an answer is chosen.
  const optionClass = (index) => {
    if (!answered) return 'quiz__option';
    if (index === question.answer) return 'quiz__option is-correct';
    if (index === selected) return 'quiz__option is-wrong';
    return 'quiz__option is-dimmed';
  };

  return (
    <div className="card quiz hue fade-up" style={{ '--hue': quiz.color }}>
      <div className="quiz__top">
        <button type="button" className="quiz__back" onClick={onExit}>
          <ArrowLeft size={16} aria-hidden /> All quizzes
        </button>
        <span className="quiz__title">{quiz.title}</span>
      </div>

      {/* One segment per question: green = right, red = wrong, outlined = current. */}
      <ol className="quiz__steps" aria-label={`Question ${current + 1} of ${total}`}>
        {quiz.questions.map((q, i) => {
          const a = answers[i];
          const state = a === undefined ? '' : a === q.answer ? 'is-correct' : 'is-wrong';
          return <li key={i} className={`${state} ${i === current ? 'is-current' : ''}`} />;
        })}
      </ol>

      <span className="quiz__counter">Question {current + 1} of {total}</span>
      <h2 className="quiz__question">{question.question}</h2>

      <ul className="quiz__options">
        {question.options.map((option, index) => (
          <li key={option}>
            <button
              type="button"
              className={optionClass(index)}
              onClick={() => choose(index)}
              disabled={answered}
            >
              <span className="quiz__letter" aria-hidden>{index + 1}</span>
              <span>{option}</span>
              {answered && index === question.answer && <CircleCheck size={20} className="quiz__mark" aria-label="Correct answer" />}
              {answered && index === selected && index !== question.answer && <CircleX size={20} className="quiz__mark" aria-label="Your answer" />}
            </button>
          </li>
        ))}
      </ul>

      {/* aria-live announces the feedback to screen readers when it appears. */}
      <div aria-live="polite">
        {answered && (
          <div className={`quiz__feedback ${selected === question.answer ? 'is-correct' : 'is-wrong'}`}>
            <strong>{selected === question.answer ? 'Correct!' : 'Not quite.'}</strong>{' '}
            {question.explanation}
          </div>
        )}
      </div>

      <div className="quiz__actions quiz__actions--end">
        <span className="quiz__keys" aria-hidden>
          <kbd>1</kbd>–<kbd>{question.options.length}</kbd> answer · <kbd>Enter</kbd> next
        </span>
        <button type="button" className="btn btn--primary" onClick={next} disabled={!answered}>
          {isLast ? 'See results' : 'Next question'} <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
