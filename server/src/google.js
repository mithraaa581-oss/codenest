// "Continue with Google": checking that a Google sign-in is real.
//
// How Google sign-in works:
//   1. The website shows Google's button. The learner picks their Google account.
//   2. Google gives the website an "ID token": a small text (a JWT) saying
//      "this is priya@gmail.com, Google id 1234…", signed with Google's secret key.
//   3. The website sends that token here. We check Google's SIGNATURE with Google's
//      public keys, so nobody can just make up a token claiming to be someone else.
//
// Setup: create an OAuth client ID in Google Cloud (see DEPLOYMENT.md) and set GOOGLE_CLIENT_ID.
// Without it, the Google button simply does not appear.
import { createPublicKey, verify } from 'node:crypto';

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

const CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

// Google changes its keys every few days, so we download them and keep them as long as Google says.
let cache = { keys: null, until: 0 };

async function googleKeys() {
  if (cache.keys && Date.now() < cache.until) return cache.keys;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error(`Could not download Google's keys (${res.status})`);
  const { keys } = await res.json();
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') ?? '')?.[1]) || 3600;
  cache = { keys, until: Date.now() + maxAge * 1000 };
  return keys;
}

const fromB64url = (part) => Buffer.from(part, 'base64url');

// Returns { googleId, email, emailVerified, name } for a genuine token, or throws.
// `getKeys` can be swapped in tests; normally it downloads Google's public keys.
export async function verifyGoogleIdToken(token, { clientId = GOOGLE_CLIENT_ID, getKeys = googleKeys, now = Date.now() } = {}) {
  if (!clientId) throw new Error('Google sign-in is not set up (GOOGLE_CLIENT_ID).');
  const parts = String(token).split('.');
  if (parts.length !== 3) throw new Error('Not a Google token.');
  const [headerB64, payloadB64, signatureB64] = parts;

  const header = JSON.parse(fromB64url(headerB64));
  if (header.alg !== 'RS256') throw new Error('Unexpected token type.');
  const jwk = (await getKeys()).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('Token signed with an unknown key.');

  // The signature covers "header.payload". Only Google's private key can produce a match.
  const signed = verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`),
    createPublicKey({ key: jwk, format: 'jwk' }),
    fromB64url(signatureB64),
  );
  if (!signed) throw new Error('Bad signature.');

  const claims = JSON.parse(fromB64url(payloadB64));
  if (!ISSUERS.includes(claims.iss)) throw new Error('Token not issued by Google.');
  if (claims.aud !== clientId) throw new Error('Token was made for another website.'); // stops tokens stolen from other sites
  if (!(claims.exp * 1000 > now)) throw new Error('Token expired.');
  if (!claims.sub || !claims.email) throw new Error('Token is missing the account details.');

  return {
    googleId: String(claims.sub),
    email: String(claims.email).toLowerCase(),
    emailVerified: claims.email_verified === true || claims.email_verified === 'true',
    name: String(claims.name || claims.given_name || claims.email.split('@')[0]).slice(0, 40),
  };
}
