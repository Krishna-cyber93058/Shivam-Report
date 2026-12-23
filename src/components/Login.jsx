import { useState } from 'react';

function Login({ onLogin, onBackHome }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userId.trim() === '9696249510' && password === '9696') {
      onLogin();
    } else {
      setError('Invalid UserID or Password');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-orb auth-orb-1" aria-hidden="true" />
      <div className="auth-orb auth-orb-2" aria-hidden="true" />
      <div className="auth-orb auth-orb-3" aria-hidden="true" />
      <div className="auth-pulse-bg" aria-hidden="true" />

      <div className="auth-shell">
        {/* Left Medical Portal Showcase */}
        <div className="auth-showcase">
          <span className="auth-showcase-badge">Lab Management System</span>
          <h1>Pathology &amp; Digital Report Portal</h1>
          <p className="auth-showcase-lead">
            Manage 25+ diagnostic tests, auto-calculated clinical ratios, multi-page A4 PDF printing, and instant patient QR verification from mobile or desktop.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <div className="auth-feature-icon" aria-hidden="true">&#10003;</div>
              <div>
                <strong>25 Diagnostic Panels Ready</strong>
                <span>CBC, KFT, LFT, Lipid, Thyroid, Vitamin D/B12, Dengue, Typhoid, Urine &amp; more</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon" aria-hidden="true">QR</div>
              <div>
                <strong>Instant QR Verified Reports</strong>
                <span>Every PDF includes a scannable QR code for patients on any phone</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon" aria-hidden="true">A4</div>
              <div>
                <strong>Clean Per-Test A4 Printing</strong>
                <span>Patient header box on every page with zero blank-page overflow</span>
              </div>
            </div>
          </div>

          <div className="auth-support-strip">
            <span>Managed by: <strong>Shivam Tripathi</strong></span>
            <span>Call / WhatsApp: <strong>9696249510</strong></span>
          </div>
        </div>

        {/* Right Login Form Card */}
        <div className="card auth-card">
          <div className="auth-card-accent" aria-hidden="true" />
          <div className="card-body">
            <div className="auth-brand">
              <div className="auth-logo-badge" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 3h6" />
                  <path d="M10 3v6.5L5.2 17.6A2 2 0 0 0 6.9 20.5h10.2a2 2 0 0 0 1.7-2.9L14 9.5V3" />
                  <path d="M7.5 15h9" />
                </svg>
              </div>
              <span className="auth-pill">Authorized Staff Access</span>
              <h2 className="auth-title">Staff Login</h2>
              <p className="auth-subtitle">Sign in to enter results &amp; generate PDFs</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="userId">UserID / Mobile No.</label>
                <div className="auth-input-icon-wrap">
                  <svg className="auth-input-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    type="text"
                    inputMode="numeric"
                    id="userId"
                    className="form-control"
                    value={userId}
                    onChange={(e) => {
                      setUserId(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter 10-digit UserID"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <div className="auth-input-icon-wrap password-input-wrap">
                  <svg className="auth-input-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter Password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button type="submit" className="btn btn-primary btn-block mt-3">
                Continue to OTP Verification
              </button>

              {onBackHome && (
                <button
                  type="button"
                  className="btn btn-secondary btn-block mt-3"
                  onClick={onBackHome}
                >
                  &larr; Back to Home Page
                </button>
              )}
            </form>

            <p className="auth-footer-note">
              Lab Management System &bull; Mobile &amp; Desktop Ready
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
