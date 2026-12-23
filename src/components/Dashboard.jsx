import { useMemo, useState } from 'react';
import { formatDateDMY } from '../utils/referenceRanges';
import './Dashboard.css';

const QUICK_PACKAGES = [
  {
    tag: 'Popular Package',
    title: 'Full Body Basic (7 Tests)',
    sub: 'CBC, KFT, LFT, Lipid, HbA1c, Thyroid & Urine R/M',
    tests: ['haematology', 'kidneyPanel', 'liverPanel', 'lipidProfile', 'hba1c', 'thyroid', 'urineRm'],
  },
  {
    tag: 'Fever Package',
    title: 'Fever & Infection (5 Tests)',
    sub: 'CBC, MP Card, Typhoid, Dengue & Urine R/M',
    tests: ['haematology', 'mpCard', 'typhoid', 'dengue', 'urineRm'],
  },
  {
    tag: 'Diabetes & Heart',
    title: 'Sugar & Cardiac (5 Tests)',
    sub: 'Fasting/PP, HbA1c, Lipid, Troponin T & I',
    tests: ['fastingSugar', 'hba1c', 'lipidProfile', 'troponinT', 'troponinI'],
  },
  {
    tag: 'Wellness',
    title: 'Vitamins & Hormones (6 Tests)',
    sub: 'Vitamin D, B12, Free Thyroid, LH, FSH, Prolactin',
    tests: ['vitaminD', 'vitaminB12', 'freeThyroid', 'lh', 'fsh', 'prolactin'],
  },
];

const SINGLE_TESTS = [
  { key: 'haematology', label: 'CBC' },
  { key: 'kidneyPanel', label: 'KFT' },
  { key: 'liverPanel', label: 'LFT' },
  { key: 'lipidProfile', label: 'Lipid Profile' },
  { key: 'thyroid', label: 'Thyroid (T3,T4,TSH)' },
  { key: 'freeThyroid', label: 'Free T3/FT4/TSH' },
  { key: 'tshOnly', label: 'TSH Only' },
  { key: 'fastingSugar', label: 'Sugar Fasting/PP' },
  { key: 'randomSugar', label: 'Sugar Random' },
  { key: 'hba1c', label: 'HbA1c' },
  { key: 'ironPanel', label: 'Iron Panel' },
  { key: 'urineRm', label: 'Urine R/M' },
  { key: 'urineCulture', label: 'Urine C/S' },
  { key: 'vitaminD', label: 'Vitamin D' },
  { key: 'vitaminB12', label: 'Vitamin B12' },
  { key: 'troponinT', label: 'Troponin T' },
  { key: 'troponinI', label: 'Troponin I' },
  { key: 'mpCard', label: 'MP Card' },
  { key: 'typhoid', label: 'Typhoid' },
  { key: 'dengue', label: 'Dengue' },
  { key: 'lh', label: 'LH' },
  { key: 'fsh', label: 'FSH' },
  { key: 'prolactin', label: 'Prolactin' },
  { key: 'psa', label: 'PSA' },
  { key: 'viralMarker', label: 'Viral Marker' },
];

const TEST_LABELS = SINGLE_TESTS.reduce((acc, item) => {
  acc[item.key] = item.label;
  return acc;
}, {});

const PIE_CATEGORIES = [
  {
    id: 'haem',
    name: 'Haematology (CBC)',
    color: '#2563eb',
    keys: ['haematology'],
  },
  {
    id: 'biochem',
    name: 'Biochemistry (LFT/KFT/Lipid)',
    color: '#0d9488',
    keys: ['kidneyPanel', 'liverPanel', 'lipidProfile', 'ironPanel'],
  },
  {
    id: 'endo',
    name: 'Diabetes & Thyroid',
    color: '#6366f1',
    keys: ['fastingSugar', 'randomSugar', 'hba1c', 'thyroid', 'freeThyroid', 'tshOnly'],
  },
  {
    id: 'urine',
    name: 'Urine & Microbiology',
    color: '#f59e0b',
    keys: ['urineRm', 'urineCulture'],
  },
  {
    id: 'special',
    name: 'Serology, Vitamins & Cardiac',
    color: '#ec4899',
    keys: [
      'vitaminD', 'vitaminB12', 'troponinT', 'troponinI',
      'mpCard', 'typhoid', 'dengue', 'lh', 'fsh', 'prolactin', 'psa', 'viralMarker',
    ],
  },
];

const PIE_RADIUS = 54;
const PIE_CIRCUMFERENCE = 2 * Math.PI * PIE_RADIUS;

function Dashboard({
  reports = [],
  onStartNewReport,
  onStartWithTests,
  onOpenReport,
  onEditReport,
  onDeleteReport,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSliceId, setActiveSliceId] = useState(null);
  const todayStr = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    let todayCount = 0;
    let totalTestsCount = 0;
    const testCounts = {};

    for (const item of reports) {
      const reportDay = item.reportDate || (item.savedAt ? item.savedAt.split('T')[0] : '');
      if (reportDay === todayStr) {
        todayCount += 1;
      }
      if (item.selectedTests) {
        for (const [key, enabled] of Object.entries(item.selectedTests)) {
          if (enabled) {
            totalTestsCount += 1;
            testCounts[key] = (testCounts[key] || 0) + 1;
          }
        }
      }
    }

    const pieSlices = PIE_CATEGORIES.map((cat) => {
      const count = cat.keys.reduce((sum, key) => sum + (testCounts[key] || 0), 0);
      return { ...cat, count };
    }).filter((s) => s.count > 0);

    const topTests = Object.entries(testCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([key, count]) => ({
        key,
        label: TEST_LABELS[key] || key,
        count,
      }));

    return {
      totalReports: reports.length,
      todayCount,
      totalTestsCount,
      pieSlices,
      topTests,
    };
  }, [reports, todayStr]);

  const pieSegments = useMemo(() => {
    const total = stats.totalTestsCount;
    if (total === 0) return [];
    let accumulated = 0;
    return stats.pieSlices.map((slice) => {
      const fraction = slice.count / total;
      const dashLen = fraction * PIE_CIRCUMFERENCE;
      const dashOffset = -accumulated * PIE_CIRCUMFERENCE;
      accumulated += fraction;
      return {
        ...slice,
        percent: Math.round(fraction * 100),
        dashLen,
        dashOffset,
      };
    });
  }, [stats]);

  const activeSlice = useMemo(
    () => pieSegments.find((s) => s.id === activeSliceId) || null,
    [pieSegments, activeSliceId]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (item) =>
        (item.patientName || '').toLowerCase().includes(q) ||
        (item.labNo || '').toLowerCase().includes(q) ||
        (item.barcodeNo || '').toLowerCase().includes(q) ||
        (item.reportId || '').toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const countActiveTests = (selectedTests) => {
    if (!selectedTests) return 0;
    return Object.values(selectedTests).filter(Boolean).length;
  };

  const maxTopTestCount = stats.topTests[0]?.count || 1;
  const barColors = ['#2563eb', '#0d9488', '#6366f1', '#f59e0b', '#ec4899'];

  return (
    <div className="container dashboard-page">
      {/* Staff Welcome Header */}
      <section className="dash-header-card">
        <div>
          <span className="dash-role-pill">Staff Dashboard &bull; Shivam Tripathi</span>
          <h1>Pathology Report Desk</h1>
          <p>
            Analytics, quick report generation, and patient PDF records with QR verification.
          </p>
        </div>
        <button type="button" className="btn dash-primary-cta" onClick={onStartNewReport}>
          + Generate New Report
        </button>
      </section>

      {/* Key Metrics */}
      <section className="dash-stats-grid" aria-label="Report statistics">
        <div className="dash-stat-card tone-blue">
          <div>
            <span className="dash-stat-val">{stats.totalReports}</span>
            <span className="dash-stat-label">Generated Reports</span>
          </div>
          <div className="dash-stat-icon blue" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
        </div>

        <div className="dash-stat-card tone-teal">
          <div>
            <span className="dash-stat-val">{stats.todayCount}</span>
            <span className="dash-stat-label">Reports Today</span>
          </div>
          <div className="dash-stat-icon teal" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
        </div>

        <div className="dash-stat-card tone-indigo">
          <div>
            <span className="dash-stat-val">{stats.totalTestsCount}</span>
            <span className="dash-stat-label">Tests Processed</span>
          </div>
          <div className="dash-stat-icon indigo" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M9 3h6" />
              <path d="M10 3v6.5L5.2 17.6A2 2 0 0 0 6.9 20.5h10.2a2 2 0 0 0 1.7-2.9L14 9.5V3" />
            </svg>
          </div>
        </div>

        <div className="dash-stat-card tone-amber">
          <div>
            <span className="dash-stat-val">25</span>
            <span className="dash-stat-label">Available Panels</span>
          </div>
          <div className="dash-stat-icon amber" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
        </div>
      </section>

      {/* Pie Chart + Top Tests Breakdown */}
      <section className="dash-analytics-grid" aria-label="Lab analytics charts">
        <div className="card dash-analytics-card">
          <div className="card-body">
            <div className="dash-section-head">
              <div>
                <h2>Department Test Distribution (Pie Chart)</h2>
                <p>Tap any slice or category to inspect percentage share</p>
              </div>
            </div>

            {pieSegments.length === 0 ? (
              <div className="dash-empty">
                <p className="mb-0">No test data yet. Generate a report to see the Pie Chart breakdown.</p>
              </div>
            ) : (
              <div className="dash-pie-layout">
                <div className="dash-pie-wrap">
                  <svg viewBox="0 0 140 140" className="dash-pie-svg" role="img" aria-label="Tests by department pie chart">
                    <circle
                      cx="70"
                      cy="70"
                      r={PIE_RADIUS}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="22"
                    />
                    {pieSegments.map((seg) => {
                      const isSelected = activeSliceId === seg.id;
                      const isDimmed = activeSliceId !== null && !isSelected;
                      return (
                        <circle
                          key={seg.id}
                          cx="70"
                          cy="70"
                          r={PIE_RADIUS}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={isSelected ? 26 : 22}
                          strokeDasharray={`${seg.dashLen} ${PIE_CIRCUMFERENCE}`}
                          strokeDashoffset={seg.dashOffset}
                          opacity={isDimmed ? 0.35 : 1}
                          className="dash-pie-slice"
                          onMouseEnter={() => setActiveSliceId(seg.id)}
                          onMouseLeave={() => setActiveSliceId(null)}
                          onClick={() => setActiveSliceId((prev) => (prev === seg.id ? null : seg.id))}
                        />
                      );
                    })}
                  </svg>
                  <div className="dash-pie-center">
                    <span className="dash-pie-center-num">
                      {activeSlice ? `${activeSlice.percent}%` : stats.totalTestsCount}
                    </span>
                    <span className="dash-pie-center-label">
                      {activeSlice ? activeSlice.name : 'Total Tests'}
                    </span>
                  </div>
                </div>

                <div className="dash-pie-legend">
                  {pieSegments.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      className={`dash-legend-item ${activeSliceId === seg.id ? 'active' : ''}`}
                      onMouseEnter={() => setActiveSliceId(seg.id)}
                      onMouseLeave={() => setActiveSliceId(null)}
                      onClick={() => setActiveSliceId((prev) => (prev === seg.id ? null : seg.id))}
                    >
                      <span className="dash-legend-left">
                        <span className="dash-legend-dot" style={{ backgroundColor: seg.color }} />
                        <span className="dash-legend-name">{seg.name}</span>
                      </span>
                      <span className="dash-legend-val">
                        {seg.count} ({seg.percent}%)
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card dash-analytics-card">
          <div className="card-body">
            <div className="dash-section-head">
              <div>
                <h2>Most Generated Tests</h2>
                <p>Top panels across saved patient reports</p>
              </div>
            </div>

            {stats.topTests.length === 0 ? (
              <div className="dash-empty">
                <p className="mb-0">Generate reports to see top test counts here.</p>
              </div>
            ) : (
              <div className="dash-bars-list">
                {stats.topTests.map((t, idx) => {
                  const pct = Math.round((t.count / maxTopTestCount) * 100);
                  return (
                    <div key={t.key} className="dash-bar-row">
                      <div className="dash-bar-meta">
                        <span>{t.label}</span>
                        <span>{t.count} report{t.count > 1 ? 's' : ''}</span>
                      </div>
                      <div className="dash-bar-track">
                        <div
                          className="dash-bar-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: barColors[idx % barColors.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Report Launcher */}
      <section className="card dash-card-block">
        <div className="card-body">
          <div className="dash-section-head">
            <div>
              <h2>Quick Generate Report</h2>
              <p>Select a package or single test to open the entry form directly</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={onStartNewReport}>
              Custom Selection &rarr;
            </button>
          </div>

          <div className="dash-quick-packages">
            {QUICK_PACKAGES.map((pkg) => (
              <button
                key={pkg.title}
                type="button"
                className="dash-pkg-btn"
                onClick={() => onStartWithTests(pkg.tests)}
              >
                <span className="dash-pkg-tag">{pkg.tag}</span>
                <span className="dash-pkg-title">{pkg.title}</span>
                <span className="dash-pkg-sub">{pkg.sub}</span>
              </button>
            ))}
          </div>

          <div className="dash-quick-tests" aria-label="Quick single test buttons">
            {SINGLE_TESTS.map((t) => (
              <button
                key={t.key}
                type="button"
                className="dash-test-pill"
                onClick={() => onStartWithTests([t.key])}
              >
                + {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Generated Reports Table / Cards */}
      <section className="card dash-card-block">
        <div className="card-body">
          <div className="dash-section-head">
            <div>
              <h2>Generated Patient Reports ({reports.length})</h2>
              <p>View PDF, print with QR code, edit results, or remove old entries</p>
            </div>
            {reports.length > 0 && (
              <div className="dash-search-wrap">
                <svg className="dash-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search patient, Lab No, ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          {filteredReports.length === 0 ? (
            <div className="dash-empty">
              <p className="mb-3">
                {reports.length === 0
                  ? 'Abhi koi report generate nahi hui hai. Nayi report banane ke liye upar click karein.'
                  : 'Search se koi report match nahi hui.'}
              </p>
              {reports.length === 0 && (
                <button type="button" className="btn btn-primary" onClick={onStartNewReport}>
                  + Generate First Report
                </button>
              )}
            </div>
          ) : (
            <div className="dash-reports-list">
              {filteredReports.map((item) => (
                <div key={item.reportId} className="dash-report-row">
                  <div className="dash-report-info">
                    <div className="dash-report-name">
                      <span>{item.patientName || 'Unnamed Patient'}</span>
                      <span className="dash-report-id">{item.reportId}</span>
                    </div>
                    <div className="dash-report-meta">
                      <span>Age/Sex: {item.ageGender || '-'}</span>
                      <span>Lab No: {item.labNo || '-'}</span>
                      <span>Barcode: {item.barcodeNo || '-'}</span>
                      <span>Date: {formatDateDMY(item.reportDate)}</span>
                      <span>Tests: {countActiveTests(item.selectedTests)}</span>
                    </div>
                  </div>
                  <div className="dash-report-actions">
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
                      aria-label={`Delete ${item.reportId}`}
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
    </div>
  );
}

export default Dashboard;
