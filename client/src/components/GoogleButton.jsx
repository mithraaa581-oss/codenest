// GoogleButton: Google's official "Continue with Google" button.
//
// Google provides the button itself (from accounts.google.com), so it looks the same as on
// every other site and Google handles choosing the account. When the learner picks an account,
// Google calls `handleCredential` with an "ID token", which we send to our server to check.
//
// It only appears when the server has a GOOGLE_CLIENT_ID (see DEPLOYMENT.md); otherwise
// this component shows nothing and the page just has the normal username + password form.
import { useEffect, useRef, useState } from 'react';

import { getAuthConfig, googleSignIn } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';
let scriptPromise = null;

// Loads Google's script once, however many buttons are on the page.
function loadGoogleScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Google sign-in. Check your connection.'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export default function GoogleButton({ onDone, onError, text = 'continue_with' }) {
  const box = useRef(null);
  const [clientId, setClientId] = useState(null);
  const [busy, setBusy] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    let alive = true;
    getAuthConfig().then((c) => alive && setClientId(c.googleClientId));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!clientId || !box.current) return;
    let alive = true;
    loadGoogleScript()
      .then((google) => {
        if (!alive || !box.current) return;
        google.accounts.id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            setBusy(true);
            try {
              onDone(await googleSignIn(credential));
            } catch (err) {
              onError?.(err.message);
              setBusy(false);
            }
          },
        });
        google.accounts.id.renderButton(box.current, {
          type: 'standard',
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text,
          width: Math.min(box.current.offsetWidth || 360, 400),
        });
      })
      .catch((err) => onError?.(err.message));
    return () => { alive = false; };
  }, [clientId, theme]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!clientId) return null;

  return (
    <>
      <div className="auth__google" aria-busy={busy}>
        <div ref={box} className="auth__google-btn" />
        {busy && <p className="auth__muted auth__center">Signing you in with Google…</p>}
      </div>
      <div className="auth__divider"><span>or</span></div>
    </>
  );
}
