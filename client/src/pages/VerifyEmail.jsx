// Verify email page: opened from the "Confirm your email" link we send after sign-up,
// e.g. /verify-email?token=abc123. It confirms the email straight away; no button needed.
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react';

import { confirmEmail, useAuth } from '../hooks/useAuth.js';
import './Auth.css';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const { loggedIn } = useAuth();
  const [state, setState] = useState(token ? 'working' : 'error');
  const [error, setError] = useState(token ? '' : 'This page needs the link from your email.');
  const sent = useRef(false); // React may run effects twice in development; the link works only once

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    confirmEmail(token)
      .then(() => setState('done'))
      .catch((err) => {
        setError(err.message);
        setState('error');
      });
  }, [token]);

  return (
    <>
      <header className="page-header auth-header">
        <div className="container">
          <span className="eyebrow">Your account</span>
          <h1>Confirm your email</h1>
          <p>This helps us reach you if you ever forget your password.</p>
        </div>
      </header>

      <div className="container auth fade-up">
        <div className="card auth__card">
          <div className="auth__form auth__center" role="status">
            {state === 'working' && (
              <>
                <span className="icon-box auth__icon"><LoaderCircle size={26} className="account__spin" aria-hidden /></span>
                <h2>Confirming…</h2>
              </>
            )}
            {state === 'done' && (
              <>
                <span className="icon-box auth__icon auth__icon--ok"><CircleCheck size={26} aria-hidden /></span>
                <h2>Email confirmed!</h2>
                <p className="auth__muted">Thanks. Your account is all set.</p>
                <Link to={loggedIn ? '/profile' : '/login'} className="btn btn--gradient">
                  {loggedIn ? 'Go to my profile' : 'Log in'}
                </Link>
              </>
            )}
            {state === 'error' && (
              <>
                <span className="icon-box auth__icon auth__icon--bad"><TriangleAlert size={26} aria-hidden /></span>
                <h2>That did not work</h2>
                <p className="auth__muted">{error}</p>
                <Link to={loggedIn ? '/profile' : '/login'} className="btn btn--secondary">
                  {loggedIn ? 'Send a new link from my profile' : 'Log in'}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
