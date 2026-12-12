// passwordStrength: a quick guess at how hard a password is to guess, for the meter on
// the sign-up form. Score 0–4. It only gives advice: the server makes the real checks.
//
// Length matters most: "correct horse battery" (long) beats "P@s5" (short but "complex").
export function passwordStrength(password, { username = '', email = '' } = {}) {
  if (!password) return { score: 0, label: '', tip: '' };
  const lower = password.toLowerCase();
  if (password.length < 8) return { score: 0, label: 'Too short', tip: 'Use at least 8 characters.' };
  if ((username && lower.includes(username.toLowerCase())) || (email && lower === email.toLowerCase())) {
    return { score: 0, label: 'Too easy', tip: 'Do not use your username or email.' };
  }

  let score = 0;
  if (password.length >= 10) score += 1;
  if (password.length >= 14) score += 1;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (kinds >= 2) score += 1;
  if (kinds >= 3) score += 1;
  if (/^(.)\1+$/.test(password) || /^(?:0123|1234|abcd|qwer|pass)/i.test(password)) score = 0; // "aaaaaaaa", "12345678"
  score = Math.min(score, 4);

  const labels = ['Weak', 'Okay', 'Good', 'Strong', 'Very strong'];
  const tip =
    score >= 3 ? 'Nice! Hard to guess.'
    : password.length < 12 ? 'Longer is stronger: try a short sentence.'
    : 'Mix in capitals, numbers or symbols.';
  return { score, label: labels[score], tip };
}
