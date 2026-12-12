// Sending emails (for now only the "reset your password" email).
//
// A server cannot just "send an email" by itself: real emails go through an email service,
// so they are not marked as spam. We use Resend (https://resend.com, free for small sites):
//   RESEND_API_KEY  your Resend key (starts with re_)
//   MAIL_FROM       who the email is from, e.g. "CodeNest <no-reply@your-domain.com>"
//                   (until you add your own domain in Resend, use "CodeNest <onboarding@resend.dev>",
//                   which can only send to the email address of your own Resend account)
//
// Without RESEND_API_KEY (e.g. on your computer) the email is printed in the server's
// terminal instead, so you can still click the link and test the whole flow.

export const EMAIL_ENABLED = Boolean(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, text, html }) {
  if (!EMAIL_ENABLED) {
    console.log(`\n✉  Email (not sent: RESEND_API_KEY is not set)\n   To: ${to}\n   Subject: ${subject}\n\n${text}\n`);
    return;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || 'CodeNest <onboarding@resend.dev>',
      to: [to],
      subject,
      text,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Email service answered ${res.status}: ${await res.text()}`);
}

// Turns characters like < and & into safe text before putting a value inside HTML.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Builds a simple, friendly email with one big button. Both a plain-text and an HTML
// version are sent: email apps show whichever they support.
function buttonEmail({ name, intro, button, link, footer }) {
  const text = `Hi ${name},\n\n${intro}\n\n${link}\n\n${footer}`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;line-height:1.5;color:#1e2235">
  <h2 style="color:#4f46e5">CodeNest</h2>
  <p>Hi ${escapeHtml(name)},</p>
  <p>${escapeHtml(intro)}</p>
  <p><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600">${escapeHtml(button)}</a></p>
  <p style="font-size:13px;color:#667">${escapeHtml(footer)}</p>
</div>`;
  return { text, html };
}

export function passwordResetEmail({ name, link, minutes }) {
  return {
    subject: 'Reset your CodeNest password',
    ...buttonEmail({
      name,
      link,
      intro: `Someone (hopefully you) asked to reset your CodeNest password. Open the link to choose a new one. It works once and expires in ${minutes} minutes.`,
      button: 'Choose a new password',
      footer: 'If you did not ask for this, you can ignore this email. Your password stays the same.',
    }),
  };
}

export function verifyEmail({ name, link }) {
  return {
    subject: 'Confirm your email for CodeNest',
    ...buttonEmail({
      name,
      link,
      intro: 'Welcome to CodeNest! Please confirm this is your email address, so we can help you if you ever forget your password.',
      button: 'Confirm my email',
      footer: 'If you did not create a CodeNest account, you can ignore this email.',
    }),
  };
}
