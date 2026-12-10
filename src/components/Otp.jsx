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

      <div className="card auth-card">
        <div className="card-body">
          <div className="auth-brand">
            <div className="auth-logo-badge" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <h2 className="auth-title">OTP Verification</h2>
            <p className="auth-subtitle">
              Enter your 4-digit security PIN to open the lab dashboard.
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
              Verify &amp; Open Home
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-block mt-3"
              onClick={onBack}
            >
              Back to Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Otp;
