import { useState } from 'react';
import './Home.css';

const TEST_CATALOG = [
  { key: 'haematology', name: 'CBC (Complete Blood Count)', cat: 'Haematology' },
  { key: 'kidneyPanel', name: 'KFT (Kidney Function)', cat: 'Biochemistry' },
  { key: 'liverPanel', name: 'LFT (Liver Panel)', cat: 'Biochemistry' },
  { key: 'lipidProfile', name: 'Lipid Profile', cat: 'Biochemistry' },
  { key: 'tshOnly', name: 'TSH Only', cat: 'Thyroid' },
  { key: 'fastingSugar', name: 'Blood Sugar Fasting & PP', cat: 'Diabetes' },
  { key: 'randomSugar', name: 'Blood Sugar Random (RBS)', cat: 'Diabetes' },
  { key: 'hba1c', name: 'HbA1c', cat: 'Diabetes' },
  { key: 'thyroid', name: 'Thyroid Profile (T3, T4, TSH)', cat: 'Thyroid' },
  { key: 'freeThyroid', name: 'Free Thyroid (FT3, FT4, TSH)', cat: 'Thyroid' },
  { key: 'ironPanel', name: 'Iron Panel Basic', cat: 'Biochemistry' },
  { key: 'urineRm', name: 'Urine R/M (Routine & Micro)', cat: 'Clinical Pathology' },
  { key: 'urineCulture', name: 'Urine C/S (Culture)', cat: 'Microbiology' },
  { key: 'vitaminD', name: 'Vitamin D (25-OH)', cat: 'Vitamins' },
  { key: 'vitaminB12', name: 'Vitamin B12', cat: 'Vitamins' },
  { key: 'troponinT', name: 'Troponin T', cat: 'Cardiac Marker' },
  { key: 'troponinI', name: 'Troponin I', cat: 'Cardiac Marker' },
  { key: 'mpCard', name: 'MP Card Test (Malaria)', cat: 'Serology' },
  { key: 'typhoid', name: 'Typhoid (Widal / Typhidot)', cat: 'Serology' },
  { key: 'dengue', name: 'Dengue (NS1, IgM, IgG)', cat: 'Serology' },
  { key: 'lh', name: 'LH (Luteinizing Hormone)', cat: 'Hormones' },
  { key: 'fsh', name: 'FSH', cat: 'Hormones' },
  { key: 'prolactin', name: 'Prolactin', cat: 'Hormones' },
  { key: 'psa', name: 'PSA (Prostate Specific Ag)', cat: 'Tumor Marker' },
  { key: 'viralMarker', name: 'Viral Marker (HIV, HCV, HBsAg)', cat: 'Serology' },
];

const QUICK_PRESETS = [
  {
    tag: 'Popular',
    title: 'Full Body Basic',
    desc: 'CBC, KFT, LFT, Lipid Profile, HbA1c, Thyroid & Urine R/M',
    tests: ['haematology', 'kidneyPanel', 'liverPanel', 'lipidProfile', 'hba1c', 'thyroid', 'urineRm'],
  },
  {
    tag: 'Fever Panel',
    title: 'Fever & Infection Check',
    desc: 'CBC, MP Card Test, Typhoid, Dengue & Urine R/M',
    tests: ['haematology', 'mpCard', 'typhoid', 'dengue', 'urineRm'],
  },
  {
    tag: 'Diabetes & Heart',
    title: 'Sugar & Cardiac Screening',
    desc: 'Fasting/PP Sugar, HbA1c, Lipid Profile, Troponin T & I',
    tests: ['fastingSugar', 'hba1c', 'lipidProfile', 'troponinT', 'troponinI'],
  },
  {
    tag: 'Wellness',
    title: 'Vitamins & Hormone Panel',
    desc: 'Vitamin D, Vitamin B12, Free Thyroid (FT3, FT4, TSH), LH, FSH, Prolactin',
    tests: ['vitaminD', 'vitaminB12', 'freeThyroid', 'lh', 'fsh', 'prolactin'],
  },
];

function Home({
  reports = [],
  onStartNewReport,
  onStartWithTests,
  onOpenReport,
  onEditReport,
  onDeleteReport,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReports = reports.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.patientName || '').toLowerCase().includes(q) ||
      (item.labNo || '').toLowerCase().includes(q) ||
      (item.barcodeNo || '').toLowerCase().includes(q) ||
      (item.reportId || '').toLowerCase().includes(q)
    );
  });

  const countActiveTests = (selectedTests) => {
    if (!selectedTests) return 0;
    return Object.values(selectedTests).filter(Boolean).length;
  };

  return (
    <div className="container home-page">
      {/* Hero Banner */}
      <section className="home-hero">
        <div className="home-hero-grid">
          <div>
            <div className="home-badge">
              <span>Accuprobe Diagnostics</span>
              <span>&bull;</span>
              <span>Digital Lab Desk</span>
            </div>
            <h1>Generate Verified Pathology Reports with Instant QR</h1>
            <p>
              Create accurate blood, urine, serology, hormone &amp; cardiac reports from phone or desktop. Every PDF includes a scannable QR code to open the patient&apos;s digital report anywhere.
            </p>
            <div className="home-hero-actions">
              <button type="button" className="btn btn-hero-primary" onClick={onStartNewReport}>
                + Create New Report
              </button>
              <button
                type="button"
                className="btn btn-hero-ghost"
                onClick={() => onStartWithTests(['haematology'])}
              >
                Quick CBC Report
              </button>
            </div>
          </div>

          <div className="home-stats-panel">
            <div className="home-stat-box">
              <div className="home-stat-val">25</div>
              <div className="home-stat-label">Diagnostic Panels</div>
            </div>
            <div className="home-stat-box">
              <div className="home-stat-val">{reports.length}</div>
              <div className="home-stat-label">Saved Reports</div>
            </div>
            <div className="home-stat-box">
              <div className="home-stat-val">QR</div>
              <div className="home-stat-label">Auto-Linked in PDF</div>
            </div>
            <div className="home-stat-box">
              <div className="home-stat-val">A4</div>
              <div className="home-stat-label">Print &amp; Mobile Ready</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Presets */}
      <section>
        <div className="section-header-row">
          <div>
            <h2 className="section-title">Quick Report Templates</h2>
            <p className="section-subtitle">Tap a package to start with pre-selected tests</p>
          </div>
        </div>
        <div className="presets-grid">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.title}
              type="button"
              className="preset-card"
              onClick={() => onStartWithTests(preset.tests)}
            >
              <span className="preset-tag">{preset.tag}</span>
              <span className="preset-title">{preset.title}</span>
              <span className="preset-desc">{preset.desc}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Reports */}
      <section className="card recent-reports-card">
        <div className="card-body">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Recent Patient Reports</h2>
              <p className="section-subtitle">Re-open, print PDF, or edit previously generated reports</p>
            </div>
            {reports.length > 0 && (
              <div className="search-input-wrap">
                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search name / Lab No..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          {filteredReports.length === 0 ? (
            <div className="empty-reports-state">
              <p className="mb-3">
                {reports.length === 0
                  ? 'No reports saved yet. Create your first patient report to see it here.'
                  : 'No reports match your search.'}
              </p>
              {reports.length === 0 && (
                <button type="button" className="btn btn-primary" onClick={onStartNewReport}>
                  + Create First Report
                </button>
              )}
            </div>
          ) : (
            <div className="reports-list">
              {filteredReports.map((item) => (
                <div key={item.reportId} className="report-history-item">
                  <div className="report-item-main">
                    <div className="report-item-name">
                      <span>{item.patientName || 'Unnamed Patient'}</span>
                      <span className="report-id-pill">{item.reportId}</span>
                    </div>
                    <div className="report-item-meta">
                      <span>Age/Sex: {item.ageGender || '-'}</span>
                      <span>Lab No: {item.labNo || '-'}</span>
                      <span>Date: {item.reportDate || '-'}</span>
                      <span>Tests: {countActiveTests(item.selectedTests)}</span>
                    </div>
                  </div>
                  <div className="report-item-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onOpenReport(item)}
                    >
                      View / PDF
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onEditReport(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => onDeleteReport(item.reportId)}
                      aria-label={`Delete report ${item.reportId}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* All 25 Diagnostic Panels */}
      <section>
        <div className="section-header-row">
          <div>
            <h2 className="section-title">All Available Tests ({TEST_CATALOG.length})</h2>
            <p className="section-subtitle">Tap any test to open the entry form with that test selected</p>
          </div>
        </div>
        <div className="catalog-grid">
          {TEST_CATALOG.map((test) => (
            <button
              key={test.key}
              type="button"
              className="catalog-item-btn"
              onClick={() => onStartWithTests([test.key])}
            >
              <span className="catalog-cat">{test.cat}</span>
              <span className="catalog-name">{test.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
