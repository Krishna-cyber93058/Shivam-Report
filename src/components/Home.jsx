import { useEffect, useMemo, useRef, useState } from 'react';
import './Home.css';

const CONTACT_NAME = 'Shivam Tripathi';
const CONTACT_PHONE = '9696249510';
const WHATSAPP_BASE = `https://wa.me/91${CONTACT_PHONE}`;

const TEST_NAME_MAP = {
  haematology: 'CBC (Complete Blood Count)',
  kidneyPanel: 'KFT (Kidney Function)',
  liverPanel: 'LFT (Liver Panel)',
  lipidProfile: 'Lipid Profile',
  ironPanel: 'Iron Panel Basic',
  fastingSugar: 'Blood Sugar Fasting & PP',
  randomSugar: 'Blood Sugar Random (RBS)',
  hba1c: 'HbA1c',
  thyroid: 'Thyroid Profile (T3, T4, TSH)',
  freeThyroid: 'Free Thyroid (FT3, FT4, TSH)',
  tshOnly: 'TSH Only',
  urineRm: 'Urine R/M (Routine & Micro)',
  urineCulture: 'Urine C/S (Culture)',
  vitaminD: 'Vitamin D (25-OH)',
  vitaminB12: 'Vitamin B12',
  troponinT: 'Troponin T',
  troponinI: 'Troponin I',
  mpCard: 'MP Card Test (Malaria)',
  typhoid: 'Typhoid (Widal / Typhidot)',
  dengue: 'Dengue (NS1, IgM, IgG)',
  viralMarker: 'Viral Marker (HIV, HCV, HBsAg)',
  lh: 'LH (Luteinizing Hormone)',
  fsh: 'FSH',
  prolactin: 'Prolactin',
  psa: 'PSA (Prostate Specific Ag)',
};

const SYMPTOM_GUIDES = [
  {
    id: 'fever',
    title: 'Fever / Chills / Body Ache',
    sub: 'Bukhar, thand lagna, sar dard ya platelet concern',
    keywords: 'fever bukhar chills malaria dengue typhoid body ache platelete',
    tests: ['haematology', 'mpCard', 'typhoid', 'dengue', 'urineRm'],
  },
  {
    id: 'fatigue',
    title: 'Weakness / Fatigue / Hair Fall',
    sub: 'Kamzori, thakan, chakkar ya haddiyon me dard',
    keywords: 'weakness fatigue kamzori thakan hair fall joint pain bone anemia',
    tests: ['haematology', 'vitaminD', 'vitaminB12', 'thyroid', 'ironPanel'],
  },
  {
    id: 'diabetes',
    title: 'Excess Thirst / Sugar Check',
    sub: 'Bar bar pyaas, peshaab ya diabetes monitoring',
    keywords: 'sugar diabetes thirst urine weight loss hba1c',
    tests: ['fastingSugar', 'hba1c', 'randomSugar', 'kidneyPanel'],
  },
  {
    id: 'cardiac',
    title: 'Chest Pain / BP / Cholesterol',
    sub: 'Seene me dard, saans phoolna ya heart screening',
    keywords: 'chest pain heart bp blood pressure cholesterol cardiac',
    tests: ['lipidProfile', 'troponinT', 'troponinI', 'haematology'],
  },
  {
    id: 'liver',
    title: 'Jaundice / Stomach Pain / Acidity',
    sub: 'Aankhon me peelapan, bhookh kam ya pet dard',
    keywords: 'jaundice piliya liver stomach pain acidity nausea vomiting',
    tests: ['liverPanel', 'viralMarker', 'haematology'],
  },
  {
    id: 'urine',
    title: 'Urine Burning / Swelling / Kidney',
    sub: 'Peshaab me jalan, bar bar aana ya pairon me sujan',
    keywords: 'urine burning infection uti kidney swelling back pain',
    tests: ['urineRm', 'urineCulture', 'kidneyPanel'],
  },
  {
    id: 'hormone',
    title: 'Thyroid / Weight Change / Periods',
    sub: 'Wazan badhna/ghatna, PCOD ya hormone balance',
    keywords: 'thyroid weight pcod periods fertility hormone hair',
    tests: ['freeThyroid', 'lh', 'fsh', 'prolactin'],
  },
  {
    id: 'prostate',
    title: 'Men 45+ Urinary / Prostate Check',
    sub: 'Umar 45+ me urine flow ya prostate screening',
    keywords: 'prostate psa men senior urinary',
    tests: ['psa', 'kidneyPanel', 'urineRm'],
  },
];

const CHECKUP_PLANS = [
  {
    tag: 'Special Offer • Most Popular',
    discount: 'Package Discount',
    featured: true,
    title: 'Complete Full Body Plan',
    desc: 'Comprehensive preventive checkup for heart, liver, kidney, blood & thyroid with home collection.',
    tests: ['haematology', 'kidneyPanel', 'liverPanel', 'lipidProfile', 'hba1c', 'thyroid', 'urineRm'],
    note: 'Includes 7 major panels • Home Sample Collection + QR Digital Report',
  },
  {
    tag: 'Fever Offer',
    discount: 'Fast Same-Day Report',
    featured: false,
    title: 'Fever & Infection Plan',
    desc: 'Recommended for seasonal fever, dengue, malaria & typhoid screening with quick reporting.',
    tests: ['haematology', 'mpCard', 'typhoid', 'dengue', 'urineRm'],
    note: 'Includes 5 essential fever panels • Home Collection Available',
  },
  {
    tag: 'Combo Discount',
    discount: 'Package Savings',
    featured: false,
    title: 'Diabetes & Cardiac Plan',
    desc: 'Ideal for blood sugar control, cholesterol & cardiac marker check at discounted package rates.',
    tests: ['fastingSugar', 'hba1c', 'lipidProfile', 'troponinT', 'troponinI'],
    note: 'Includes 5 sugar & heart panels • Morning Home Collection',
  },
  {
    tag: 'Wellness Offer',
    discount: 'Combo Discount',
    featured: false,
    title: 'Vitamin & Hormone Plan',
    desc: 'Checks vitamin deficiency, thyroid balance & reproductive hormones with accurate reporting.',
    tests: ['vitaminD', 'vitaminB12', 'freeThyroid', 'lh', 'fsh', 'prolactin'],
    note: 'Includes 6 wellness & hormone panels • Digital PDF + QR Report',
  },
];

const REPORT_SLIDES = [
  {
    id: 'home-collection',
    theme: 'slide-theme-blue',
    badge: 'Lab Management System • Home Sample Collection',
    title: 'Safe Home Sample Collection & Discount Packages',
    desc: 'Ghar baithe blood aur urine sample collection book karein. Special package discounts ke saath accurate digital reports same day paayein.',
    image: '/images/slide-samples.jpg',
    imageAlt: 'Blood sample collection tubes in a clinical pathology laboratory rack',
    captionText: 'Doorstep Sample Collection Available',
    captionTag: 'Home Visit',
  },
  {
    id: 'qr-report',
    theme: 'slide-theme-teal',
    badge: 'Instant QR Verification • Digital Reporting',
    title: 'Scan PDF QR Code to Open Your Report Anywhere',
    desc: 'Har report ke last me verified QR code milta hai — phone camera se scan karke apna digital PDF report turant dekhein aur download karein.',
    image: '/images/slide-qr.jpg',
    imageAlt: 'Smartphone scanning QR code on printed pathology lab report',
    captionText: 'QR Code Verified Digital Report',
    captionTag: 'Instant Scan',
  },
  {
    id: 'lab-analysis',
    theme: 'slide-theme-indigo',
    badge: 'Trusted Diagnostics • Accurate Lab Reporting',
    title: 'High-Precision Blood, Hormone & Serology Testing',
    desc: 'CBC, LFT, KFT, Lipid, Thyroid, Vitamin D/B12, Dengue, Typhoid aur Cardiac markers ki bharosemand reporting standard reference ranges ke saath.',
    image: '/images/slide-lab.svg',
    imageAlt: 'Clinical lab tubes and digital Complete Blood Count report preview',
    captionText: 'Accurate & Doctor-Ready Reports',
    captionTag: 'Quality Lab',
  },
  {
    id: 'per-test-pages',
    theme: 'slide-theme-emerald',
    badge: 'Clean A4 Reporting • Multi-Page Format',
    title: 'Structured Per-Test Reports with Patient Header',
    desc: 'Har test alag clean page par patient details ke saath print aur digital PDF me milta hai — padhne aur share karne me aasan.',
    image: '/images/slide-pages.svg',
    imageAlt: 'Multi-page pathology lab report sheets with patient header box',
    captionText: 'Clean Digital & Printed Reporting',
    captionTag: 'A4 Ready',
  },
];

function Home({ onRequireLogin, onOpenReportById }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState(['fever']);
  const [symptomSearch, setSymptomSearch] = useState('');
  const [lookupReportId, setLookupReportId] = useState('');
  const [lookupError, setLookupError] = useState('');
  const touchStartX = useRef(null);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % REPORT_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + REPORT_SLIDES.length) % REPORT_SLIDES.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % REPORT_SLIDES.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (diff > 45) handleNextSlide();
      else if (diff < -45) handlePrevSlide();
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const toggleSymptom = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const visibleSymptoms = useMemo(() => {
    const q = symptomSearch.trim().toLowerCase();
    if (!q) return SYMPTOM_GUIDES;
    return SYMPTOM_GUIDES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.sub.toLowerCase().includes(q) ||
        s.keywords.toLowerCase().includes(q)
    );
  }, [symptomSearch]);

  const recommendedTests = useMemo(() => {
    const set = new Set();
    for (const symId of selectedSymptoms) {
      const found = SYMPTOM_GUIDES.find((s) => s.id === symId);
      if (found) {
        found.tests.forEach((t) => set.add(t));
      }
    }
    return Array.from(set);
  }, [selectedSymptoms]);

  const buildWhatsAppLink = (messageText) =>
    `${WHATSAPP_BASE}?text=${encodeURIComponent(messageText)}`;

  const symptomWhatsAppUrl = useMemo(() => {
    const symptomTitles = SYMPTOM_GUIDES.filter((s) => selectedSymptoms.includes(s.id))
      .map((s) => s.title)
      .join(', ');
    const testNames = recommendedTests.map((k) => TEST_NAME_MAP[k] || k).join(', ');
    const msg = `Namaste ${CONTACT_NAME} ji, mujhe home sample collection / blood test karwana hai.\nSymptoms: ${
      symptomTitles || symptomSearch || 'General Checkup'
    }\nPreferred Tests: ${testNames || 'Please suggest'}`;
    return buildWhatsAppLink(msg);
  }, [selectedSymptoms, recommendedTests, symptomSearch]);

  const handleLookupSubmit = async (e) => {
    e.preventDefault();
    const cleaned = lookupReportId.trim();
    if (!cleaned || !onOpenReportById) return;
    setLookupError('');
    const ok = await onOpenReportById(cleaned);
    if (!ok) {
      setLookupError('Report ID nahi mila. Kripya sahi Report ID (jaise ACP-...) check karein.');
    }
  };

  return (
    <div className="container home-page">
      {/* Interactive Image Slider */}
      <section
        className="home-slider-section"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label="Lab Management System Highlights"
      >
        <div
          className="home-slider-track"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {REPORT_SLIDES.map((slide, idx) => (
            <div key={slide.id} className={`home-slide ${slide.theme}`}>
              <div className="home-slide-grid">
                <div>
                  <div className="home-badge">{slide.badge}</div>
                  {idx === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
                  <p className="home-slide-desc">{slide.desc}</p>
                  <div className="home-hero-actions">
                    <a
                      href={buildWhatsAppLink(
                        `Namaste ${CONTACT_NAME} ji, mujhe home sample collection & blood test offers ke baare me book karna hai.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-hero-primary"
                    >
                      Book Home Collection (WhatsApp)
                    </a>
                    <a href={`tel:+91${CONTACT_PHONE}`} className="btn btn-hero-ghost">
                      Call: {CONTACT_PHONE}
                    </a>
                  </div>
                </div>

                <div className="slide-image-frame">
                  <img src={slide.image} alt={slide.imageAlt} />
                  <div className="slide-image-caption">
                    <span>{slide.captionText}</span>
                    <span className="slide-caption-tag">{slide.captionTag}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="slider-controls">
          <div className="slider-dots" role="tablist" aria-label="Slider navigation">
            {REPORT_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`slider-dot ${idx === activeSlide ? 'active' : ''}`}
                onClick={() => setActiveSlide(idx)}
                aria-label={`Show slide ${idx + 1}`}
                aria-selected={idx === activeSlide}
              />
            ))}
          </div>

          <div className="slider-arrows">
            <button
              type="button"
              className="slider-arrow-btn"
              onClick={handlePrevSlide}
              aria-label="Previous slide"
            >
              &#8249;
            </button>
            <button
              type="button"
              className="slider-arrow-btn"
              onClick={handleNextSlide}
              aria-label="Next slide"
            >
              &#8250;
            </button>
          </div>
        </div>
      </section>

      {/* Home Collection, Discount & Reporting Highlights */}
      <section id="offers" className="offers-strip" aria-label="Lab services and offers">
        <div className="offer-pill-card">
          <div className="offer-icon-badge blue">HC</div>
          <div>
            <strong>Home Sample Collection</strong>
            <span>Ghar ya office se safe &amp; hygienic sample pickup</span>
          </div>
        </div>
        <div className="offer-pill-card">
          <div className="offer-icon-badge green">%</div>
          <div>
            <strong>Special Combo Discounts</strong>
            <span>Full Body &amp; Health Packages par special discount offers</span>
          </div>
        </div>
        <div className="offer-pill-card">
          <div className="offer-icon-badge teal">QR</div>
          <div>
            <strong>Fast &amp; Accurate Reporting</strong>
            <span>Same-day digital PDF report with scannable QR verification</span>
          </div>
        </div>
        <div className="offer-pill-card">
          <div className="offer-icon-badge amber">24x7</div>
          <div>
            <strong>Direct WhatsApp Support</strong>
            <span>{CONTACT_NAME}: {CONTACT_PHONE} par turant booking</span>
          </div>
        </div>
      </section>

      {/* About Us & Lab Promise */}
      <section id="about" className="card about-section-card">
        <div className="card-body">
          <div className="about-grid">
            <div>
              <span className="symptom-badge-tag">About Lab Management System</span>
              <h2 className="section-title">Trusted Diagnostic Care &amp; Digital Reporting</h2>
              <p className="about-text">
                Hum patients, clinics aur hospitals ko accurate pathology testing, hygienic <strong>home sample collection</strong>, aur fast digital PDF reporting provide karte hain. Har report me standard reference ranges aur scannable <strong>QR verification</strong> hota hai taaki doctor aur patient kabhi bhi online report verify kar sakein.
              </p>
              <div className="about-highlights">
                <span className="about-highlight-chip">&#10003; Home Collection Available</span>
                <span className="about-highlight-chip">&#10003; Package Discount Offers</span>
                <span className="about-highlight-chip">&#10003; QR Verified Reports</span>
                <span className="about-highlight-chip">&#10003; Same-Day Digital PDF</span>
              </div>
            </div>

            <div className="about-offer-box">
              <span className="offer-hot-tag">Special Offer</span>
              <h3>Home Collection + Combo Package Discount</h3>
              <p>
                Full Body, Fever, Diabetes, Heart aur Vitamin &amp; Hormone health plans par special discount aur ghar se sample pickup ke liye WhatsApp par message karein.
              </p>
              <div className="about-offer-actions">
                <a
                  href={buildWhatsAppLink(
                    `Namaste ${CONTACT_NAME} ji, mujhe discount health package aur home sample collection offer ke baare me jankari chahiye.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm"
                >
                  Get Offer on WhatsApp
                </a>
                <a href="#plans" className="btn btn-secondary btn-sm">
                  View Plans &darr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Symptom-Based Test Finder */}
      <section id="symptoms" className="card symptom-finder-card">
        <div className="card-body">
          <span className="symptom-badge-tag">Symptom-Based Test Guide</span>
          <div className="section-header-row" style={{ marginBottom: '0.35rem' }}>
            <div>
              <h2 className="section-title">Apne Symptoms Batayein — Preferred Tests Paayein</h2>
              <p className="section-subtitle">
                Apni problem ya symptom select karein, system turant sahi tests suggest karega — phir WhatsApp par book karein
              </p>
            </div>
            {selectedSymptoms.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedSymptoms([])}
              >
                Clear Symptoms
              </button>
            )}
          </div>

          <div className="symptom-search-row">
            <input
              type="text"
              className="form-control"
              placeholder="Apna symptom likhein (jaise: bukhar, weakness, sugar, urine, chest, thyroid)..."
              value={symptomSearch}
              onChange={(e) => setSymptomSearch(e.target.value)}
            />
          </div>

          <div className="symptom-chips-grid">
            {visibleSymptoms.map((sym) => {
              const isSelected = selectedSymptoms.includes(sym.id);
              return (
                <button
                  key={sym.id}
                  type="button"
                  className={`symptom-chip-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggleSymptom(sym.id)}
                >
                  <div className="symptom-chip-head">
                    <span className="symptom-chip-title">{sym.title}</span>
                    <span className="symptom-check-dot">{isSelected ? '✓' : ''}</span>
                  </div>
                  <span className="symptom-chip-sub">{sym.sub}</span>
                </button>
              );
            })}
          </div>

          <div className="symptom-results-box">
            <div className="symptom-results-header">
              <h3>
                {recommendedTests.length > 0
                  ? `Preferred Tests (${recommendedTests.length} Recommended)`
                  : 'Koi bhi symptom select karein tests dekhne ke liye'}
              </h3>
            </div>

            {recommendedTests.length > 0 && (
              <div className="recommended-tests-pills">
                {recommendedTests.map((testKey) => (
                  <span key={testKey} className="recommended-test-pill">
                    <span>&#10003;</span>
                    <span>{TEST_NAME_MAP[testKey] || testKey}</span>
                  </span>
                ))}
              </div>
            )}

            <div className="symptom-actions-row">
              <a
                href={symptomWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                WhatsApp Par Book Karein ({CONTACT_PHONE})
              </a>
              <a href={`tel:+91${CONTACT_PHONE}`} className="btn btn-secondary">
                Call for Home Collection
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Health Checkup Plans & Discount Packages */}
      <section id="plans" className="plans-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">Discount Health Plans &amp; Home Collection Packages</h2>
            <p className="section-subtitle">
              Special discounted checkup packages chunein aur WhatsApp par doorstep sample collection book karein
            </p>
          </div>
        </div>
        <div className="plans-grid">
          {CHECKUP_PLANS.map((plan) => {
            const planWaUrl = buildWhatsAppLink(
              `Namaste ${CONTACT_NAME} ji, mujhe "${plan.title}" (Home Collection + Discount Offer) book karna hai.\nTests: ${plan.tests
                .map((k) => TEST_NAME_MAP[k] || k)
                .join(', ')}`
            );
            return (
              <div
                key={plan.title}
                className={`plan-card ${plan.featured ? 'plan-card-featured' : ''}`}
              >
                <div>
                  <div className="plan-top-row">
                    <span className="plan-tag">{plan.tag}</span>
                    <span className="plan-count-badge">{plan.discount}</span>
                  </div>
                  <h3 className="plan-title">{plan.title}</h3>
                  <p className="plan-desc">{plan.desc}</p>
                  <ul className="plan-tests-list">
                    {plan.tests.map((testKey) => (
                      <li key={testKey}>{TEST_NAME_MAP[testKey] || testKey}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="plan-meta-note">{plan.note}</div>
                  <div className="plan-actions" style={{ gridTemplateColumns: '1fr' }}>
                    <a
                      href={planWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp btn-sm"
                    >
                      Book Plan on WhatsApp (Offer)
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Patient Digital Report Lookup by Report ID */}
      <section id="verify" className="card report-lookup-card">
        <div className="card-body">
          <div className="section-header-row" style={{ marginBottom: '0.65rem' }}>
            <div>
              <h2 className="section-title">Download / Verify Digital Report by Report ID</h2>
              <p className="section-subtitle">
                Apne report par diya Report ID (jaise <code>ACP-REKHA009</code>) daal kar digital report dekhein
              </p>
            </div>
          </div>
          <form className="report-lookup-form" onSubmit={handleLookupSubmit}>
            <input
              type="text"
              className="form-control"
              placeholder="Enter Report ID (e.g. ACP-REKHA009)"
              value={lookupReportId}
              onChange={(e) => {
                setLookupReportId(e.target.value);
                if (lookupError) setLookupError('');
              }}
              required
            />
            <button type="submit" className="btn btn-primary">
              Open Digital Report
            </button>
          </form>
          {lookupError && <div className="error-message mt-3 mb-0">{lookupError}</div>}
        </div>
      </section>

      {/* Staff Login Strip */}
      <section className="staff-lock-card">
        <div>
          <h3>Lab Staff Portal (Report Generation)</h3>
          <p>
            Lab technicians &amp; staff report entry, PDF generation aur analytics dashboard ke liye login karein.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onRequireLogin}>
          Staff Login &rarr;
        </button>
      </section>

      {/* Contact & Footer (Shivam Tripathi) */}
      <footer id="contact" className="contact-footer-card">
        <div className="contact-footer-grid">
          <div>
            <span className="contact-role-pill">Contact &bull; Home Collection &bull; Support</span>
            <h2>{CONTACT_NAME}</h2>
            <p className="contact-footer-meta">
              Call &amp; WhatsApp: <strong>+91 {CONTACT_PHONE}</strong> &bull; Home Sample Collection, Package Offers &amp; Report Support
            </p>
          </div>
          <div className="contact-footer-actions">
            <a href={`tel:+91${CONTACT_PHONE}`} className="btn btn-hero-primary">
              Call: {CONTACT_PHONE}
            </a>
            <a
              href={buildWhatsAppLink(
                `Namaste ${CONTACT_NAME} ji, mujhe home sample collection / blood test ke baare me baat karni hai.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              WhatsApp Chat
            </a>
          </div>
        </div>
        <div className="contact-footer-bottom">
          <span>Lab Management System &bull; Home Collection &amp; Digital Reporting</span>
          <span>Contact: {CONTACT_NAME} ({CONTACT_PHONE})</span>
        </div>
      </footer>

      {/* Floating WhatsApp Quick Help */}
      <a
        href={buildWhatsAppLink(
          `Namaste ${CONTACT_NAME} ji, mujhe home sample collection / test booking ke baare me puchhna hai.`
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp-pill no-print"
        aria-label={`Chat on WhatsApp with ${CONTACT_NAME}`}
      >
        <span>WhatsApp</span>
        <span>&bull;</span>
        <span>{CONTACT_PHONE}</span>
      </a>
    </div>
  );
}

export default Home;
