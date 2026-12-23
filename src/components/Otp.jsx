import { useState } from 'react';

function Otp({ onVerify, onBack }) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.trim() === '2026') {
      onVerify();
    } else {
      setError('Invalid OTP. Please try again.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-orb auth-orb-1" aria-hidden="true" />
      <div className="auth-orb auth-orb-2" aria-hidden="true" />
      <div className="auth-orb auth-orb-3" aria-hidden="true" />
      <div className="auth-pulse-bg" aria-hidden="true" />

      <div className="auth-shell">
        <div className="auth-showcase">
          <span className="auth-showcase-badge">2-Step Security Check</span>
          <h1>Verify Staff Session</h1>
          <p className="auth-showcase-lead">
            Enter your 4-digit verification PIN to unlock patient report entry, PDF generation, and saved lab records.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <div className="auth-feature-icon" aria-hidden="true">1</div>
              <div>
                <strong>Protected Patient Records</strong>
                <span>Only verified lab staff can create, edit, or delete reports</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon" aria-hidden="true">2</div>
              <div>
                <strong>Instant PDF &amp; QR Output</strong>
                <span>Every generated report carries an authentic QR verification link</span>
              </div>
            </div>
          </div>

          <div className="auth-support-strip">
            <span>Managed by: <strong>Shivam Tripathi</strong></span>
            <span>Call / WhatsApp: <strong>9696249510</strong></span>
          </div>
        </div>

        <div className="card auth-card">
          <div className="auth-card-accent" aria-hidden="true" />
          <div className="card-body">
            <div className="auth-brand">
              <div className="auth-logo-badge" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <span className="auth-pill">Lab Management System</span>
              <h2 className="auth-title">OTP Verification</h2>
              <p className="auth-subtitle">
                Enter your 4-digit security PIN to open the lab portal.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="otp">4-Digit Security OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  id="otp"
                  className="form-control text-center"
                  style={{ fontSize: '1.5rem', letterSpacing: '0.45rem', fontWeight: 700 }}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••"
                  maxLength="4"
                  autoFocus
                  required
                />
              </div>

              {error && <div className="error-message text-center">{error}</div>}

              <button type="submit" className="btn btn-primary btn-block mt-3">
                Verify &amp; Open Dashboard
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-block mt-3"
                onClick={onBack}
              >
                &larr; Back to Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Otp;
