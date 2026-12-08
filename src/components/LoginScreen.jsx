import React, { useState } from 'react';
import { FaShieldAlt, FaEnvelope, FaUser, FaKey, FaArrowRight, FaSyncAlt, FaSun, FaMoon } from 'react-icons/fa';
import { useTimetable } from '../context/TimetableContext';

export default function LoginScreen() {
  const { signInWithUser, API_BASE, theme, toggleTheme } = useTimetable();

  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpMeta, setOtpMeta] = useState(null); // { token, expiresAt, mail_sent, demo_code, offline }
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [loginErr, setLoginErr] = useState('');
  const [loginInfo, setLoginInfo] = useState('');

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setLoginErr('');
    setLoginInfo('');

    const cleanName = loginName.trim();
    const cleanEmail = loginEmail.trim().toLowerCase();

    if (!cleanName) {
      setLoginErr('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setLoginErr('Please enter a valid email address.');
      return;
    }

    setLoadingOtp(true);
    try {
      const res = await fetch(`${API_BASE}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail }),
        signal: AbortSignal.timeout(2000)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginErr(data.error || 'Could not generate OTP code.');
        setLoadingOtp(false);
        return;
      }

      setOtpMeta(data);
      setOtpStep(true);
      setLoginInfo(
        data.mail_sent
          ? `We sent a 4-digit sign-in code to ${cleanEmail}.`
          : `4-digit OTP ready for ${cleanEmail}.`
      );
    } catch {
      // Smooth offline/demo OTP fallback when Java backend isn't running
      const fallbackCode = String(Math.floor(1000 + Math.random() * 9000));
      setOtpMeta({
        ok: true,
        token: `offline-${fallbackCode}`,
        expiresAt: Date.now() + 10 * 60 * 1000,
        mail_sent: false,
        demo_code: fallbackCode,
        offline: true
      });
      setOtpStep(true);
      setLoginInfo(`4-digit OTP generated for ${cleanEmail} (Offline Sync Mode).`);
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoginErr('');
    const cleanCode = otpCode.replace(/\D/g, '').slice(0, 4);

    if (!/^\d{4}$/.test(cleanCode)) {
      setLoginErr('Please enter the 4-digit code.');
      return;
    }

    setLoadingOtp(true);
    try {
      if (otpMeta?.offline) {
        if (Date.now() > Number(otpMeta.expiresAt)) {
          setLoginErr('Code expired. Please request a new 4-digit code.');
          setLoadingOtp(false);
          return;
        }
        if (cleanCode !== otpMeta.demo_code) {
          setLoginErr('Invalid 4-digit code. Please check and try again.');
          setLoadingOtp(false);
          return;
        }
        signInWithUser({ name: loginName.trim(), email: loginEmail.trim().toLowerCase() });
        return;
      }

      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim().toLowerCase(),
          code: cleanCode,
          token: otpMeta?.token,
          expiresAt: otpMeta?.expiresAt
        }),
        signal: AbortSignal.timeout(2000)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginErr(data.error || 'Invalid 4-digit code.');
        setLoadingOtp(false);
        return;
      }

      signInWithUser({ name: loginName.trim(), email: loginEmail.trim().toLowerCase() });
    } catch {
      setLoginErr('Verification request failed. Please try resending the code.');
    } finally {
      setLoadingOtp(false);
    }
  };

  return (
    <div className="login-screen-backdrop">
      <div className="login-theme-corner">
        <button
          type="button"
          className="btn-theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {theme === 'dark' ? <FaSun /> : <FaMoon />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
      <div className="login-card">
        <div className="login-brand-header">
          <div className="brand-logo-spc-wrap" style={{ width: '56px', height: '56px' }}>
            <img src="/sms-logo.jpg" alt="SMS Logo" className="brand-spc-img animated-logo-pulse" />
          </div>
          <div>
            <h1 className="login-brand-title">SMS — Schedule Manager</h1>
            <p className="login-brand-sub">Automated Timetable Conflict Detector</p>
          </div>
        </div>

        <div className="login-sync-pill">
          <FaSyncAlt /> Cross-Device Sync &amp; Passwordless OTP Sign-In
        </div>

        {!otpStep ? (
          <form onSubmit={handleSendOtp} className="stacked-form" style={{ marginTop: '1.25rem' }}>
            <div className="form-input-group">
              <label><FaUser /> Full Name</label>
              <input
                type="text"
                placeholder="e.g. Nishtha Sharma"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-input-group">
              <label><FaEnvelope /> Email Address</label>
              <input
                type="email"
                placeholder="e.g. nishtha@chitkara.edu.in"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            {loginErr && <div className="login-err-box">{loginErr}</div>}

            <button type="submit" className="btn-action-primary btn-full" disabled={loadingOtp}>
              <span>{loadingOtp ? 'Sending Code...' : 'Send 4-Digit Code'}</span>
              <FaArrowRight />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="stacked-form" style={{ marginTop: '1.25rem' }}>
            {loginInfo && <div className="login-info-box">{loginInfo}</div>}

            {otpMeta?.demo_code && (
              <div className="login-demo-pill">
                <span>
                  <FaKey style={{ marginRight: '6px' }} />
                  Your 4-Digit OTP: <strong style={{ letterSpacing: '3px', fontSize: '1.05rem' }}>{otpMeta.demo_code}</strong>
                </span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setOtpCode(otpMeta.demo_code)}
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div className="form-input-group">
              <label><FaShieldAlt /> Enter 4-Digit Verification Code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                className="otp-code-input"
                placeholder="••••"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                autoFocus
                required
              />
            </div>

            {loginErr && <div className="login-err-box">{loginErr}</div>}

            <button type="submit" className="btn-action-primary btn-full" disabled={loadingOtp}>
              <span>{loadingOtp ? 'Verifying...' : 'Verify & Sign In'}</span>
              <FaArrowRight />
            </button>

            <div className="otp-actions-row">
              <button type="button" className="link-btn" onClick={handleSendOtp} disabled={loadingOtp}>
                Resend Code
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setOtpStep(false);
                  setOtpCode('');
                  setLoginErr('');
                  setLoginInfo('');
                }}
              >
                Change Email
              </button>
            </div>
          </form>
        )}

        <p className="login-footer-note">
          Sign in with the same email on any device to keep your timetable, faculty leaves, and conflict feed synced automatically.
        </p>
      </div>
    </div>
  );
}
