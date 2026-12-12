// Login page: one page with three small forms, switched with ?mode= in the URL:
//   /login               log in with your username (or email) and password
//   /login?mode=signup   create an account
//   /login?mode=forgot   "Forgot password?": get a reset link by email
//
// After logging in you stay logged in on this device (for 30 days), even when you close the app.
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowBigUp, Check, Eye, EyeOff, KeyRound, LogIn, MailCheck, UserPlus, X } from 'lucide-react';

import { checkUsername, forgotPassword, logIn, signUp, useAuth } from '../hooks/useAuth.js';
import GoogleButton from '../components/GoogleButton.jsx';
import { passwordStrength } from '../utils/passwordStrength.js';
import './Auth.css';

const TITLES = {
  login: { eyebrow: 'Welcome back', title: 'Log in to CodeNest', text: 'Pick up right where you left off, on any device.' },
  signup: { eyebrow: 'Join CodeNest', title: 'Create your free account', text: 'Your progress, streak and badges are saved to your account and follow you everywhere.' },
  forgot: { eyebrow: 'No worries', title: 'Forgot your password?', text: 'Tell us your username or email and we will email you a link to choose a new one.' },
};

export default function Login() {
  const { enabled, loggedIn } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const mode = TITLES[params.get('mode')] ? params.get('mode') : 'login';
  // Where to go after logging in: the page that sent you here, or your profile.
  const next = params.get('next')?.startsWith('/') ? params.get('next') : '/profile';

  if (loggedIn) return <Navigate to={next} replace />;

  const switchTo = (m) => setParams((p) => {
    const q = new URLSearchParams(p);
    if (m === 'login') q.delete('mode');
    else q.set('mode', m);
    return q;
  });
  const t = TITLES[mode];

  return (
    <>
      <header className="page-header auth-header">
        <div className="container">
          <span className="eyebrow">{t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p>{t.text}</p>
        </div>
      </header>

      <div className="container auth fade-up">
        <div className="card auth__card">
          {!enabled ? (
            <p className="auth__note">
              Accounts need the CodeNest server, and this copy of the site was built without its address
              (VITE_API_URL). Your progress is still saved in this browser.
            </p>
          ) : mode === 'signup' ? (
            <SignupForm onDone={() => navigate(next, { replace: true })} switchTo={switchTo} />
          ) : mode === 'forgot' ? (
            <ForgotForm switchTo={switchTo} />
          ) : (
            <LoginForm onDone={() => navigate(next, { replace: true })} switchTo={switchTo} />
          )}
        </div>
      </div>
    </>
  );
}

// ---------- Shared pieces ----------

// Runs an async action, keeping track of "busy" and the error message for the form.
function useSubmit(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, submit };
}

// A password box with a button to show or hide what you typed.
// It also warns when Caps Lock is on, a very common reason for "wrong password".
export function PasswordInput({ id, value, onChange, autoComplete, ...rest }) {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const checkCaps = (e) => setCaps(Boolean(e.getModifierState?.('CapsLock')));
  return (
    <div className="auth__password">
      <div className="auth__password-box">
        <input
          id={id}
          className="input"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={checkCaps}
          onKeyUp={checkCaps}
          onBlur={() => setCaps(false)}
          autoComplete={autoComplete}
          required
          {...rest}
        />
        <button
          type="button"
          className="auth__eye"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          title={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
        </button>
      </div>
      {caps && (
        <span className="auth__caps" role="status">
          <ArrowBigUp size={14} aria-hidden /> Caps Lock is on
        </span>
      )}
    </div>
  );
}

function FormError({ error, onForgot }) {
  if (!error) return null;
  return (
    <p className="auth__error" role="alert">
      {error}{' '}
      {onForgot && /locked|forgot|do not match/i.test(error) && (
        <button type="button" className="link-btn" onClick={onForgot}>Reset my password</button>
      )}
    </p>
  );
}

// ---------- Log in ----------

function LoginForm({ onDone, switchTo }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, setError, submit } = useSubmit(async () => {
    await logIn(login, password);
    onDone();
  });

  return (
    <form className="auth__form" onSubmit={submit}>
      <GoogleButton onDone={onDone} onError={setError} />
      <div className="field">
        <label htmlFor="login-id">Username or email</label>
        <input
          id="login-id"
          className="input"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          autoFocus
        />
      </div>
      <div className="field">
        <div className="auth__label-row">
          <label htmlFor="login-password">Password</label>
          <button type="button" className="link-btn auth__small" onClick={() => switchTo('forgot')}>
            Forgot password?
          </button>
        </div>
        <PasswordInput id="login-password" value={password} onChange={setPassword} autoComplete="current-password" />
      </div>
      <FormError error={error} onForgot={() => switchTo('forgot')} />
      <button type="submit" className="btn btn--gradient auth__submit" disabled={busy}>
        <LogIn size={17} aria-hidden /> {busy ? 'Logging in…' : 'Log in'}
      </button>
      <p className="auth__switch">
        New to CodeNest? <button type="button" className="link-btn" onClick={() => switchTo('signup')}>Create an account</button>
      </p>
    </form>
  );
}

// ---------- Sign up ----------

function SignupForm({ onDone, switchTo }) {
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));
  const { busy, error, setError, submit } = useSubmit(async () => {
    await signUp(form);
    onDone();
  });
  const usernameStatus = useUsernameCheck(form.username);
  const strength = passwordStrength(form.password, form);

  return (
    <form className="auth__form" onSubmit={submit}>
      <GoogleButton onDone={onDone} onError={setError} text="signup_with" />
      <div className="field">
        <label htmlFor="su-name">Your name</label>
        <input id="su-name" className="input" value={form.name} onChange={(e) => set('name')(e.target.value)}
          autoComplete="name" maxLength={40} required autoFocus />
      </div>
      <div className="field">
        <label htmlFor="su-username">Username <span className="auth__muted">(your user ID for logging in)</span></label>
        <input
          id="su-username"
          className="input"
          value={form.username}
          onChange={(e) => set('username')(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          minLength={3}
          maxLength={20}
          required
          aria-describedby="su-username-hint"
        />
        <UsernameHint status={usernameStatus} />
      </div>
      <div className="field">
        <label htmlFor="su-email">Email</label>
        <input id="su-email" className="input" type="email" value={form.email} onChange={(e) => set('email')(e.target.value)}
          autoComplete="email" required aria-describedby="su-email-hint" />
        <span id="su-email-hint" className="auth__hint">Only used to help you if you forget your password.</span>
      </div>
      <div className="field">
        <label htmlFor="su-password">Password</label>
        <PasswordInput id="su-password" value={form.password} onChange={set('password')} autoComplete="new-password"
          minLength={8} aria-describedby="su-password-hint" />
        <StrengthMeter id="su-password-hint" strength={strength} />
      </div>
      <FormError error={error} />
      <button type="submit" className="btn btn--gradient auth__submit" disabled={busy || usernameStatus.state === 'taken'}>
        <UserPlus size={17} aria-hidden /> {busy ? 'Creating your account…' : 'Create account'}
      </button>
      <p className="auth__muted auth__center">
        Progress you already made in this browser is added to your new account.
      </p>
      <p className="auth__switch">
        Already have an account? <button type="button" className="link-btn" onClick={() => switchTo('login')}>Log in</button>
      </p>
    </form>
  );
}

// ---------- Forgot password ----------

function ForgotForm({ switchTo }) {
  const [login, setLogin] = useState('');
  const [sent, setSent] = useState('');
  const { busy, error, submit } = useSubmit(async () => setSent(await forgotPassword(login)));

  if (sent) {
    return (
      <div className="auth__form auth__center">
        <span className="icon-box auth__icon"><MailCheck size={26} aria-hidden /></span>
        <h2>Check your email</h2>
        <p className="auth__muted">{sent}</p>
        <p className="auth__muted">The link works once and expires in 1 hour.</p>
        <button type="button" className="btn btn--secondary" onClick={() => switchTo('login')}>Back to log in</button>
      </div>
    );
  }

  return (
    <form className="auth__form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="fp-login">Username or email</label>
        <input id="fp-login" className="input" value={login} onChange={(e) => setLogin(e.target.value)}
          autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus />
      </div>
      <FormError error={error} />
      <button type="submit" className="btn btn--gradient auth__submit" disabled={busy}>
        <KeyRound size={17} aria-hidden /> {busy ? 'Sending…' : 'Email me a reset link'}
      </button>
      <p className="auth__switch">
        Remembered it? <button type="button" className="link-btn" onClick={() => switchTo('login')}>Back to log in</button>
      </p>
    </form>
  );
}

// Small link used by other pages, e.g. <LoginLink>Log in to sync</LoginLink>.
export function LoginLink({ children, className = 'btn btn--gradient btn--sm', next }) {
  const to = next ? `/login?next=${encodeURIComponent(next)}` : '/login';
  return <Link to={to} className={className}>{children}</Link>;
}

// ---------- Sign-up helpers ----------

// Asks the server "is this username free?" a moment after the learner stops typing.
function useUsernameCheck(username) {
  const [status, setStatus] = useState({ state: 'idle' });
  useEffect(() => {
    if (username.length < 3) return setStatus({ state: 'idle' });
    setStatus({ state: 'checking' });
    let alive = true;
    const timer = setTimeout(() => {
      checkUsername(username)
        .then((r) => alive && setStatus(r.available ? { state: 'free' } : { state: 'taken', reason: r.reason }))
        .catch(() => alive && setStatus({ state: 'idle' })); // offline: the server checks again on submit
    }, 400);
    return () => { alive = false; clearTimeout(timer); };
  }, [username]);
  return status;
}

function UsernameHint({ status }) {
  if (status.state === 'free') {
    return <span id="su-username-hint" className="auth__hint auth__hint--ok"><Check size={13} aria-hidden /> Available</span>;
  }
  if (status.state === 'taken') {
    return <span id="su-username-hint" className="auth__hint auth__hint--bad"><X size={13} aria-hidden /> {status.reason}</span>;
  }
  return (
    <span id="su-username-hint" className="auth__hint" aria-live="polite">
      {status.state === 'checking' ? 'Checking…' : '3–20 letters, numbers, dots or underscores, like priya_codes'}
    </span>
  );
}

// Four bars that fill up and change colour as the password gets stronger.
export function StrengthMeter({ id, strength }) {
  return (
    <div id={id} className={`strength strength--${strength.score}`} aria-live="polite">
      <div className="strength__bars" aria-hidden>
        {[1, 2, 3, 4].map((n) => <span key={n} className={strength.label && strength.score >= n - 1 ? 'is-on' : ''} />)}
      </div>
      <span className="auth__hint">
        {strength.label ? <><strong>{strength.label}.</strong> {strength.tip}</> : 'At least 8 characters. A short sentence works well.'}
      </span>
    </div>
  );
}
