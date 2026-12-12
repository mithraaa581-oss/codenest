// AccountCard: the "Account" box on the profile page.
//   Logged out → invites you to log in or sign up, so your progress is saved to an account.
//   Logged in  → your username and email (confirmed or not), whether your progress is synced,
//                and the security settings: change password, devices you are logged in on,
//                log out, delete account.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck, Cloud, CloudOff, KeyRound, Laptop, LoaderCircle, LogOut, MailWarning, RefreshCw, Smartphone,
  Trash2, TriangleAlert, UserPlus,
} from 'lucide-react';

import {
  changePassword, deleteAccount, listSessions, logOut, logOutDevice, logOutOtherDevices, refreshUser,
  sendVerificationEmail, useAuth,
} from '../hooks/useAuth.js';
import { pullAndMerge, syncStatusStore } from '../sync/cloudSync.js';
import { PasswordInput, StrengthMeter } from '../pages/Login.jsx';
import { passwordStrength } from '../utils/passwordStrength.js';
import './AccountCard.css';

const STATUS = {
  syncing: { icon: LoaderCircle, text: 'Saving to your account…', spin: true },
  saved: { icon: Cloud, text: 'Progress saved to your account' },
  offline: { icon: CloudOff, text: 'Offline: changes are kept here and saved when you are back online' },
  error: { icon: TriangleAlert, text: 'Could not save just now. We will try again.' },
  off: { icon: Cloud, text: 'Connecting…' },
};

export default function AccountCard() {
  const { enabled, loggedIn, user } = useAuth();
  if (!enabled) return null; // site built without a server: nothing to log in to
  if (!loggedIn) return <GuestCard />;
  return <MemberCard user={user} />;
}

function GuestCard() {
  return (
    <section className="card account account--guest" aria-labelledby="account-title">
      <span className="icon-box"><Cloud size={22} aria-hidden /></span>
      <div className="account__text">
        <h2 id="account-title">Save your progress to an account</h2>
        <p className="profile__muted">
          Right now everything is saved only in this browser. With a free account it follows you to your
          phone, laptop or any computer, and you stay logged in when you reopen the app.
        </p>
      </div>
      <div className="account__actions">
        <Link to="/login?mode=signup&next=/profile" className="btn btn--gradient btn--sm">
          <UserPlus size={16} aria-hidden /> Create account
        </Link>
        <Link to="/login?next=/profile" className="btn btn--secondary btn--sm">Log in</Link>
      </div>
    </section>
  );
}

function MemberCard({ user }) {
  const status = syncStatusStore.use();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null); // which panel is open: 'password' | 'delete' | null
  const s = STATUS[status] ?? STATUS.off;
  const Icon = s.icon;

  // Refresh the account details when the profile opens (e.g. email confirmed on the phone).
  useEffect(() => { refreshUser().catch(() => {}); }, []);

  const doLogOut = async () => {
    setBusy(true);
    await logOut();
  };
  const toggle = (panel) => setOpen((p) => (p === panel ? null : panel));

  return (
    <section className="card account" aria-labelledby="account-title">
      <div className="account__head">
        <div className="account__text">
          <h2 id="account-title">Account</h2>
          <p className="account__who">
            <strong>@{user.username}</strong> <span className="profile__muted">· {user.email}</span>
            {user.emailVerified && (
              <span className="account__badge" title="Email confirmed"><BadgeCheck size={14} aria-hidden /> Confirmed</span>
            )}
            {user.googleLinked && <span className="account__badge account__badge--google">Google</span>}
          </p>
          <p className={`account__status account__status--${status}`} role="status">
            <Icon size={15} aria-hidden className={s.spin ? 'account__spin' : undefined} /> {s.text}
            {(status === 'error' || status === 'offline') && (
              <button type="button" className="link-btn" onClick={pullAndMerge}>
                <RefreshCw size={13} aria-hidden /> Retry
              </button>
            )}
          </p>
        </div>
        <div className="account__actions">
          <button type="button" className="btn btn--secondary btn--sm" onClick={doLogOut} disabled={busy}>
            <LogOut size={16} aria-hidden /> {busy ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      </div>

      {!user.emailVerified && <VerifyBanner email={user.email} />}

      <div className="account__section">
        <div className="account__row">
          <div>
            <h3><KeyRound size={16} aria-hidden /> Password</h3>
            <p className="profile__muted">
              {user.hasPassword ? 'Change it any time. Your other devices will be logged out.' : 'You sign in with Google. Add a password to also log in with your username.'}
            </p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggle('password')} aria-expanded={open === 'password'}>
            {open === 'password' ? 'Cancel' : user.hasPassword ? 'Change password' : 'Set a password'}
          </button>
        </div>
        {open === 'password' && <PasswordForm user={user} onDone={() => setOpen(null)} />}
      </div>

      <DevicesSection />

      <div className="account__section">
        <div className="account__row">
          <div>
            <h3><Trash2 size={16} aria-hidden /> Delete account</h3>
            <p className="profile__muted">Removes your account and everything saved in it, for good.</p>
          </div>
          {open !== 'delete' && (
            <button type="button" className="btn btn--danger btn--sm" onClick={() => toggle('delete')}>Delete account</button>
          )}
        </div>
        {open === 'delete' && <DeleteAccountForm user={user} onCancel={() => setOpen(null)} />}
      </div>

      <p className="profile__muted account__note">
        Logging out removes your data from this browser only. It stays safe in your account.
      </p>
    </section>
  );
}

// ---------- "Please confirm your email" ----------

function VerifyBanner({ email }) {
  const [state, setState] = useState({ busy: false, message: '', error: '' });
  const send = async () => {
    setState({ busy: true, message: '', error: '' });
    try {
      setState({ busy: false, message: await sendVerificationEmail(), error: '' });
    } catch (err) {
      setState({ busy: false, message: '', error: err.message });
    }
  };
  return (
    <div className="account__banner" role="note">
      <MailWarning size={18} aria-hidden />
      <div>
        <strong>Please confirm your email.</strong>{' '}
        {state.message || `We sent a link to ${email}. It lets us help you if you forget your password.`}
        {state.error && <span className="field__error"> {state.error}</span>}
      </div>
      <button type="button" className="link-btn" onClick={send} disabled={state.busy}>
        {state.busy ? 'Sending…' : 'Resend link'}
      </button>
    </div>
  );
}

// ---------- Change (or set) password ----------

function PasswordForm({ user, onDone }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (next !== confirm) return setError('The two new passwords are not the same.');
    setBusy(true);
    setError('');
    try {
      await changePassword(current, next);
      setDone(true);
      setTimeout(onDone, 2500);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (done) return <p className="account__success" role="status"><BadgeCheck size={16} aria-hidden /> Password saved. Other devices were logged out.</p>;

  return (
    <form className="account__form" onSubmit={submit}>
      {user.hasPassword && (
        <div className="field">
          <label htmlFor="cp-current">Current password</label>
          <PasswordInput id="cp-current" value={current} onChange={setCurrent} autoComplete="current-password" autoFocus />
        </div>
      )}
      <div className="field">
        <label htmlFor="cp-new">New password</label>
        <PasswordInput id="cp-new" value={next} onChange={setNext} autoComplete="new-password" minLength={8}
          autoFocus={!user.hasPassword} aria-describedby="cp-hint" />
        <StrengthMeter id="cp-hint" strength={passwordStrength(next, user)} />
      </div>
      <div className="field">
        <label htmlFor="cp-confirm">Type the new password again</label>
        <PasswordInput id="cp-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} />
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      <div className="account__actions">
        <button type="submit" className="btn btn--gradient btn--sm" disabled={busy}>
          {busy ? 'Saving…' : 'Save password'}
        </button>
      </div>
    </form>
  );
}

// ---------- Devices you are logged in on ----------

const isPhone = (device) => /Android|iPhone|iPad/.test(device);

function timeAgo(ms) {
  const minutes = Math.round((Date.now() - ms) / 60000);
  if (minutes < 2) return 'Active now';
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days} day${days === 1 ? '' : 's'} ago` : new Date(ms).toLocaleDateString();
}

function DevicesSection() {
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    listSessions().then(setSessions, (err) => setError(err.message));
  }, []);
  useEffect(load, [load]);

  const remove = async (id) => {
    await logOutDevice(id).catch((err) => setError(err.message));
    load();
  };
  const removeOthers = async () => {
    await logOutOtherDevices().catch((err) => setError(err.message));
    load();
  };
  const others = sessions?.filter((s) => !s.current).length ?? 0;

  return (
    <div className="account__section">
      <div className="account__row">
        <div>
          <h3><Laptop size={16} aria-hidden /> Where you are logged in</h3>
          <p className="profile__muted">Do not recognise a device? Log it out and change your password.</p>
        </div>
        {others > 0 && (
          <button type="button" className="btn btn--secondary btn--sm" onClick={removeOthers}>Log out all other devices</button>
        )}
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      {!sessions && !error && <p className="profile__muted">Loading…</p>}
      {sessions && (
        <ul className="devices">
          {sessions.map((s) => {
            const DeviceIcon = isPhone(s.device) ? Smartphone : Laptop;
            return (
              <li key={s.id} className="devices__item">
                <span className="icon-box devices__icon"><DeviceIcon size={18} aria-hidden /></span>
                <div className="devices__text">
                  <strong>{s.device}</strong>
                  <span className="profile__muted">
                    {s.current ? <span className="devices__current">This device</span> : timeAgo(s.lastUsedAt)}
                    {' · '}since {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {!s.current && (
                  <button type="button" className="link-btn" onClick={() => remove(s.id)}>Log out</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ---------- Delete account ----------
// Needs the password (or, for Google-only accounts, the username), so nobody can do it
// on a computer you left logged in.
function DeleteAccountForm({ user, onCancel }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await deleteAccount(user.hasPassword ? { password: value } : { confirm: value });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="account__delete" onSubmit={submit}>
      <p>
        <strong>Delete your account for good?</strong> Your progress, scores, streak and profile are removed from the
        server and this browser. This cannot be undone.
      </p>
      <div className="field">
        {user.hasPassword ? (
          <>
            <label htmlFor="del-confirm">Type your password to confirm</label>
            <PasswordInput id="del-confirm" value={value} onChange={setValue} autoComplete="current-password" autoFocus />
          </>
        ) : (
          <>
            <label htmlFor="del-confirm">Type your username <strong>{user.username}</strong> to confirm</label>
            <input id="del-confirm" className="input" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoFocus />
          </>
        )}
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      <div className="account__actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={onCancel}>Keep my account</button>
        <button type="submit" className="btn btn--danger btn--sm" disabled={busy || !value}>
          <Trash2 size={16} aria-hidden /> {busy ? 'Deleting…' : 'Delete forever'}
        </button>
      </div>
    </form>
  );
}
