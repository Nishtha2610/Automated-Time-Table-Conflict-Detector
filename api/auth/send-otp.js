import crypto from 'node:crypto';

function getSecret() {
  return process.env.OTP_SECRET || process.env.MYSQL_URL || process.env.DATABASE_URL || 'sms-timetable-otp-hmac-secret-2026';
}

export function signOtp(email, code, expiresAt) {
  const payload = `${email.toLowerCase()}|${code}|${expiresAt}`;
  return crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { name, email } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();

  if (!cleanName) {
    return res.status(400).json({ ok: false, error: 'Please enter your full name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const code = String(crypto.randomInt(1000, 10000));
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const token = signOtp(cleanEmail, code, expiresAt);

  // Optional Resend email delivery if RESEND_API_KEY is configured in Vercel
  if (process.env.RESEND_API_KEY) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM || 'SMS Timetable <onboarding@resend.dev>',
          to: [cleanEmail],
          subject: `Your SMS Sign-In Code: ${code}`,
          html: `<div style="font-family:sans-serif;padding:16px">
            <h2>Hi ${cleanName},</h2>
            <p>Your 4-digit sign-in code for <b>SMS — Automated Timetable Conflict Detector</b> is:</p>
            <div style="font-size:32px;font-weight:700;letter-spacing:6px;color:#7c3aed;margin:14px 0">${code}</div>
            <p style="color:#475569;font-size:13px">This code expires in 10 minutes.</p>
          </div>`,
        }),
      });
      if (r.ok) {
        return res.status(200).json({ ok: true, token, expiresAt, mail_sent: true });
      }
    } catch (err) {
      // Fall through to demo code if mail provider fails
    }
  }

  return res.status(200).json({
    ok: true,
    token,
    expiresAt,
    mail_sent: false,
    demo_code: code,
  });
}
