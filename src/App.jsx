import { useEffect, useState } from 'react';
import Login from './components/Login';
import Otp from './components/Otp';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import ReportForm from './components/ReportForm';
import ReportPreview from './components/ReportPreview';
import {
  decodeReportParam,
  deleteReportWithBackend,
  fetchReportByIdWithFallback,
  fetchReportsWithFallback,
  getReportHistory,
  saveReportWithBackend,
} from './utils/reportSharing';

function App() {
  const [authState, setAuthState] = useState('home'); // 'home', 'login', 'otp', 'form', 'preview'
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pendingTests, setPendingTests] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [reports, setReports] = useState(() => getReportHistory());

  const [publicReport, setPublicReport] = useState(null);
  const [publicLoading, setPublicLoading] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('r') || params.get('id'));
  });
  const [publicError, setPublicError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchReportsWithFallback().then((list) => {
      if (active && Array.isArray(list)) {
        setReports(list);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encodedParam = params.get('r');
    const idParam = params.get('id');

    if (!encodedParam && !idParam) {
      return;
    }

    let cancelled = false;

    async function loadSharedReport() {
      let decoded = null;
      if (encodedParam) {
        decoded = await decodeReportParam(encodedParam);
      } else if (idParam) {
        decoded = await fetchReportByIdWithFallback(idParam);
      }

      if (!cancelled) {
        if (decoded) {
          setPublicReport(decoded);
          setPublicError(false);
        } else {
          setPublicError(true);
        }
        setPublicLoading(false);
      }
    }

    loadSharedReport();

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshReports = async () => {
    const list = await fetchReportsWithFallback();
    setReports(list);
  };

  const handleOpenLogin = () => {
    setPendingTests(null);
    setAuthState('login');
  };

  const handleLogin = () => setAuthState('otp');

  const handleOtpVerify = () => {
    setIsAuthenticated(true);
    refreshReports();
    if (pendingTests !== null) {
      if (pendingTests.length > 0) {
        const selectedTests = {};
        for (const key of pendingTests) {
          selectedTests[key] = true;
        }
        setReportData({ selectedTests });
      } else {
        setReportData(null);
      }
      setPendingTests(null);
      setFormKey((k) => k + 1);
      setAuthState('form');
    } else {
      setAuthState('dashboard');
    }
  };

  const handleBackToLogin = () => setAuthState('login');

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPendingTests(null);
    setReportData(null);
    setAuthState('home');
  };

  const handleStartNewReport = () => {
    if (!isAuthenticated) {
      setPendingTests([]);
      setAuthState('login');
      return;
    }
    setReportData(null);
    setFormKey((k) => k + 1);
    setAuthState('form');
  };

  const handleStartWithTests = (testKeys) => {
    if (!isAuthenticated) {
      setPendingTests(testKeys);
      setAuthState('login');
      return;
    }
    const selectedTests = {};
    for (const key of testKeys) {
      selectedTests[key] = true;
    }
    setReportData({ selectedTests });
    setFormKey((k) => k + 1);
    setAuthState('form');
  };

  const handleOpenSavedReport = (item) => {
    setReportData(item);
    setAuthState('preview');
  };

  const handleEditSavedReport = (item) => {
    setReportData(item);
    setFormKey((k) => k + 1);
    setAuthState('form');
  };

  const handleDeleteSavedReport = async (reportId) => {
    const updated = await deleteReportWithBackend(reportId);
    setReports(updated);
  };

  const handleGeneratePdf = async (data) => {
    const saved = await saveReportWithBackend(data);
    await refreshReports();
    setReportData(saved);
    setAuthState('preview');
  };

  const handleBackToForm = () => {
    setFormKey((k) => k + 1);
    setAuthState('form');
  };

  const handleBackToHome = () => {
    setPendingTests(null);
    setAuthState(isAuthenticated ? 'dashboard' : 'home');
    refreshReports();
  };

  const handleOpenReportById = async (reportId) => {
    const found = await fetchReportByIdWithFallback(reportId);
    if (found) {
      setPublicReport(found);
      setPublicError(false);
      return true;
    }
    return false;
  };

  const handleExitPublicToHome = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setPublicReport(null);
    setPublicError(false);
    setPublicLoading(false);
    setAuthState('home');
  };

  if (publicLoading) {
    return (
      <div className="auth-wrapper">
        <div className="card auth-card">
          <div className="card-body text-center">
            <h3>Loading Digital Report...</h3>
            <p className="text-muted mb-0">Verifying QR code data</p>
          </div>
        </div>
      </div>
    );
  }

  if (publicError) {
    return (
      <div className="auth-wrapper">
        <div className="card auth-card">
          <div className="card-body text-center">
            <h3 className="mb-3">Report Not Found</h3>
            <p className="text-muted mb-4">
              This QR link could not be decoded or the report is unavailable.
            </p>
            <button type="button" className="btn btn-primary btn-block" onClick={handleExitPublicToHome}>
              Open Home Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (publicReport) {
    return (
      <div className="App">
        <ReportPreview
          data={publicReport}
          isPublicView={true}
          onStaffLogin={handleExitPublicToHome}
        />
      </div>
    );
  }

  const showNavbar =
    authState === 'home' ||
    authState === 'dashboard' ||
    authState === 'form' ||
    authState === 'preview';

  return (
    <div className="App">
      {showNavbar && (
        <header className="app-navbar no-print">
          <div className="app-navbar-inner">
            <button type="button" className="app-brand" onClick={handleBackToHome}>
              <div className="app-brand-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 3h6" />
                  <path d="M10 3v6.5L5.2 17.6A2 2 0 0 0 6.9 20.5h10.2a2 2 0 0 0 1.7-2.9L14 9.5V3" />
                  <path d="M7.5 15h9" />
                </svg>
              </div>
              <div className="app-brand-text">
                <span className="app-brand-name">Lab Management System</span>
                <span className="app-brand-sub">Diagnostic Report Portal</span>
              </div>
            </button>

            <div className="app-nav-actions">
              {authState === 'home' && !isAuthenticated && (
                <>
                  <a href="#about" className="btn btn-secondary nav-pill-btn nav-link-desktop">
                    About
                  </a>
                  <a href="#plans" className="btn btn-secondary nav-pill-btn nav-link-desktop">
                    Plans &amp; Offers
                  </a>
                  <a href="#contact" className="btn btn-secondary nav-pill-btn nav-link-desktop">
                    Contact
                  </a>
                </>
              )}
              <button
                type="button"
                className={`btn nav-pill-btn ${
                  authState === 'home' || authState === 'dashboard' ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={handleBackToHome}
              >
                {isAuthenticated ? 'Dashboard' : 'Home'}
              </button>
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    className={`btn nav-pill-btn ${authState === 'form' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={handleStartNewReport}
                  >
                    + New Report
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger nav-pill-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary nav-pill-btn"
                  onClick={handleOpenLogin}
                >
                  Staff Login
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {authState === 'login' && <Login onLogin={handleLogin} onBackHome={handleBackToHome} />}
      {authState === 'otp' && <Otp onVerify={handleOtpVerify} onBack={handleBackToLogin} />}

      {authState === 'home' && !isAuthenticated && (
        <Home
          isAuthenticated={false}
          reports={reports}
          onRequireLogin={handleOpenLogin}
          onOpenReportById={handleOpenReportById}
          onStartNewReport={handleStartNewReport}
          onStartWithTests={handleStartWithTests}
          onOpenReport={handleOpenSavedReport}
          onEditReport={handleEditSavedReport}
          onDeleteReport={handleDeleteSavedReport}
        />
      )}

      {authState === 'dashboard' && isAuthenticated && (
        <Dashboard
          reports={reports}
          onStartNewReport={handleStartNewReport}
          onStartWithTests={handleStartWithTests}
          onOpenReport={handleOpenSavedReport}
          onEditReport={handleEditSavedReport}
          onDeleteReport={handleDeleteSavedReport}
        />
      )}

      {authState === 'form' && isAuthenticated && (
        <div className="no-print">
          <ReportForm
            key={formKey}
            onGeneratePdf={handleGeneratePdf}
            onBackHome={handleBackToHome}
            initialData={reportData || {}}
          />
        </div>
      )}

      {authState === 'preview' && isAuthenticated && reportData && (
        <ReportPreview
          data={reportData}
          onBack={handleBackToForm}
          onBackHome={handleBackToHome}
        />
      )}
    </div>
  );
}

export default App;
