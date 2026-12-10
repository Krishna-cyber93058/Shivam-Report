import { useState } from 'react';

function Login({ onLogin }) {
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

      <div className="card auth-card">
        <div className="card-body">
          <div className="auth-brand">
            <div className="auth-logo-badge" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 3h6" />
                <path d="M10 3v6.5L5.2 17.6A2 2 0 0 0 6.9 20.5h10.2a2 2 0 0 0 1.7-2.9L14 9.5V3" />
                <path d="M7.5 15h9" />
              </svg>
            </div>
            <h2 className="auth-title">Accuprobe Diagnostics</h2>
            <p className="auth-subtitle">Pathology &amp; Digital Report Portal</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="userId">UserID / Mobile No.</label>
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
                placeholder="Enter UserID"
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="password-input-wrap">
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
              Continue to Verification
            </button>
          </form>

          <p className="auth-footer-note">
            Authorized Laboratory Personnel Only &bull; Mobile &amp; Desktop Ready
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
