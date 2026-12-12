// Reset password page: opened from the link in the "reset your password" email,
// e.g. /reset-password?token=abc123. You choose a new password and are logged straight in.
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';

import { resetPassword } from '../hooks/useAuth.js';
import { PasswordInput, StrengthMeter } from './Login.jsx';
import { passwordStrength } from '../utils/passwordStrength.js';
import './Auth.css';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return setError('The two passwords are not the same.');
    setBusy(true);
    setError('');
    try {
      await resetPassword(token, password);
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <header className="page-header auth-header">
        <div className="container">
          <span className="eyebrow">Almost there</span>
          <h1>Choose a new password</h1>
          <p>Pick something you have not used before. You will be logged in right after.</p>
        </div>
      </header>

      <div className="container auth fade-up">
        <div className="card auth__card">
          {!token ? (
            <div className="auth__form auth__center">
              <p className="auth__muted">This page needs the link from your email.</p>
              <Link to="/login?mode=forgot" className="btn btn--gradient">Get a new link</Link>
            </div>
          ) : (
            <form className="auth__form" onSubmit={submit}>
              <div className="field">
                <label htmlFor="rp-password">New password</label>
                <PasswordInput id="rp-password" value={password} onChange={setPassword} autoComplete="new-password"
                  minLength={8} autoFocus aria-describedby="rp-hint" />
                <StrengthMeter id="rp-hint" strength={passwordStrength(password)} />
              </div>
              <div className="field">
                <label htmlFor="rp-confirm">Type it again</label>
                <PasswordInput id="rp-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} />
              </div>
              {error && (
                <p className="auth__error" role="alert">
                  {error}{' '}
                  {/expired|invalid/i.test(error) && <Link to="/login?mode=forgot">Get a new link</Link>}
                </p>
              )}
              <button type="submit" className="btn btn--gradient auth__submit" disabled={busy}>
                <Check size={17} aria-hidden /> {busy ? 'Saving…' : 'Save new password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
