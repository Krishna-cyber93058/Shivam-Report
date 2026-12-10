import { useEffect, useState } from 'react';
import Login from './components/Login';
import Otp from './components/Otp';
import Home from './components/Home';
import ReportForm from './components/ReportForm';
import ReportPreview from './components/ReportPreview';
import {
  decodeReportParam,
  deleteReportFromHistory,
  getReportById,
  getReportHistory,
  saveReportToHistory,
} from './utils/reportSharing';

function App() {
  const [authState, setAuthState] = useState('login'); // 'login', 'otp', 'home', 'form', 'preview'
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
        decoded = getReportById(idParam);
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

  const handleLogin = () => setAuthState('otp');
  const handleOtpVerify = () => {
    setReports(getReportHistory());
    setAuthState('home');
  };
  const handleBackToLogin = () => setAuthState('login');

  const handleLogout = () => {
    setReportData(null);
    setAuthState('login');
  };

  const handleStartNewReport = () => {
    setReportData(null);
    setFormKey((k) => k + 1);
    setAuthState('form');
  };

  const handleStartWithTests = (testKeys) => {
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

  const handleDeleteSavedReport = (reportId) => {
    const updated = deleteReportFromHistory(reportId);
    setReports(updated);
  };

  const handleGeneratePdf = (data) => {
    const saved = saveReportToHistory(data);
    setReports(getReportHistory());
    setReportData(saved);
    setAuthState('preview');
  };

  const handleBackToForm = () => {
    setFormKey((k) => k + 1);
    setAuthState('form');
  };

  const handleBackToHome = () => {
    setReports(getReportHistory());
    setAuthState('home');
  };

  const handleExitPublicToLogin = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setPublicReport(null);
    setPublicError(false);
    setPublicLoading(false);
    setAuthState('login');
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
            <button type="button" className="btn btn-primary btn-block" onClick={handleExitPublicToLogin}>
              Open Lab Login Portal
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
          onStaffLogin={handleExitPublicToLogin}
        />
      </div>
    );
  }

  const showNavbar = authState === 'home' || authState === 'form' || authState === 'preview';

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
                <span className="app-brand-name">Accuprobe Diagnostics</span>
                <span className="app-brand-sub">Pathology Report System</span>
              </div>
            </button>

            <div className="app-nav-actions">
              <button
                type="button"
                className={`btn nav-pill-btn ${authState === 'home' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={handleBackToHome}
              >
                Home
              </button>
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
            </div>
          </div>
        </header>
      )}

      {authState === 'login' && <Login onLogin={handleLogin} />}
      {authState === 'otp' && <Otp onVerify={handleOtpVerify} onBack={handleBackToLogin} />}

      {authState === 'home' && (
        <Home
          reports={reports}
          onStartNewReport={handleStartNewReport}
          onStartWithTests={handleStartWithTests}
          onOpenReport={handleOpenSavedReport}
          onEditReport={handleEditSavedReport}
          onDeleteReport={handleDeleteSavedReport}
        />
      )}

      {authState === 'form' && (
        <div className="no-print">
          <ReportForm
            key={formKey}
            onGeneratePdf={handleGeneratePdf}
            onBackHome={handleBackToHome}
            initialData={reportData || {}}
          />
        </div>
      )}

      {authState === 'preview' && reportData && (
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
