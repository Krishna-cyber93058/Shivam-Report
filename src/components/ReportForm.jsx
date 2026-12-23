import { useEffect, useMemo, useState } from 'react';
import { calculateIndices } from '../utils/calculations';
import { detectGender, formatDateDMY, getFieldStatus, getRangesForGender } from '../utils/referenceRanges';
import { getReportHistory } from '../utils/reportSharing';
import './ReportForm.css';

const DRAFT_STORAGE_KEY = 'accuprobe_form_draft_v1';

const TEST_OPTIONS = [
  // Existing 10 panels
  { key: 'haematology', label: 'Complete Blood Count (CBC)' },
  { key: 'hba1c', label: 'HbA1c (Glycated hemoglobin)' },
  { key: 'fastingSugar', label: 'Glucose (Fasting & PP)' },
  { key: 'randomSugar', label: 'Glucose Random' },
  { key: 'lipidProfile', label: 'Lipid Profile' },
  { key: 'liverPanel', label: 'Liver Panel (LFT)' },
  { key: 'thyroid', label: 'Thyroid Profile-I (T3, T4, TSH)' },
  { key: 'tshOnly', label: 'TSH Only' },
  { key: 'ironPanel', label: 'Iron Panel Basic' },
  { key: 'kidneyPanel', label: 'Kidney Panel-2 (KFT)' },

  // 15 diagnostic tests
  { key: 'freeThyroid', label: 'Free Thyroid (Free T3, FT4, TSH)' },
  { key: 'urineRm', label: 'Urine R/M (Routine & Microscopy)' },
  { key: 'urineCulture', label: 'Urine C/S (Culture & Sensitivity)' },
  { key: 'vitaminD', label: 'Vitamin D (25-OH)' },
  { key: 'vitaminB12', label: 'Vitamin B12' },
  { key: 'troponinT', label: 'Troponin T' },
  { key: 'troponinI', label: 'Troponin I' },
  { key: 'mpCard', label: 'MP Card Test (Malaria)' },
  { key: 'typhoid', label: 'Typhoid (Widal / Typhidot)' },
  { key: 'dengue', label: 'Dengue (NS1, IgM, IgG)' },
  { key: 'lh', label: 'LH (Luteinizing Hormone)' },
  { key: 'fsh', label: 'FSH (Follicle Stimulating Hormone)' },
  { key: 'prolactin', label: 'Prolactin' },
  { key: 'psa', label: 'PSA (Prostate Specific Antigen)' },
  { key: 'viralMarker', label: 'Viral Marker (HIV, HCV, HBsAg)' },
];

const EMPTY_SELECTED_TESTS = TEST_OPTIONS.reduce((acc, item) => {
  acc[item.key] = false;
  return acc;
}, {});

function suggestNextLabNo() {
  try {
    const history = getReportHistory();
    let maxNum = 9;
    for (const item of history) {
      const m = String(item.labNo || '').match(/LAB-?(\d+)/i);
      if (m) {
        const parsed = parseInt(m[1], 10);
        if (!isNaN(parsed) && parsed > maxNum) maxNum = parsed;
      }
    }
    return `LAB${String(maxNum + 1).padStart(3, '0')}`;
  } catch {
    return 'LAB010';
  }
}

function buildDefaultFormData(today) {
  return {
    patientName: '', ageGender: '', gender: 'M', patientPhone: '',
    referedBy: 'SELF', barcodeNo: '', labNo: suggestNextLabNo(),
    reportDate: today, sampleRecDate: today, sampleCollDate: today, regDate: today,

    // Haematology
    haemoglobin: '', tlc: '', rbc: '', hct: '', mcv: '', mch: '', mchc: '',
    polymorphs: '', lymphocytes: '', eosinophils: '', monocytes: '', basophils: '',
    absNeutrophil: '', absLymphocyte: '', absEosinophil: '', absMonocyte: '', absBasophil: '',
    plateletCount: '', mpv: '', pdw: '', pct: '', rdwCv: '', rdwSd: '',
    mentzerIndex: '', rdwi: '', greenKingIndex: '', nlr: '', lmr: '', plr: '',

    // Diabetes
    hba1c: '', averageGlucose: '', fastingSugar: '', sugarPp: '', sugarRandom: '',

    // Lipid Profile
    cholesterol: '', triglyceride: '', hdl: '', ldl: '', vldl: '',
    ldlHdlRatio: '', hdlLdlRatio: '', cholHdlRatio: '', nonHdlCholesterol: '',

    // Liver Panel
    totalBilirubin: '', directBilirubin: '', indirectBilirubin: '',
    sgot: '', sgpt: '', alkPhosphatase: '', tProtein: '', albumin: '', globulin: '',
    agRatio: '', gammaGt: '', sgotSgptRatio: '',

    // Thyroid
    t3: '', t4: '', tsh: '',

    // Iron Panel
    iron: '', tibc: '', uibc: '', transferrinSat: '',

    // Kidney Panel
    bloodUrea: '', creatinine: '', uricAcid: '', sodium: '', potassium: '', chloride: '',
    calcium: '', phosphorus: '', bun: '', bunCreatinineRatio: '', ureaCreatinineRatio: '', egfr: '',

    // Free Thyroid
    freeT3: '', freeT4: '', freeTsh: '',

    // Urine R/M
    urineColour: 'Pale Yellow', urineAppearance: 'Clear', urineSpGravity: '1.015', urinePh: '6.0',
    urineProtein: 'Negative', urineGlucose: 'Negative', urineKetone: 'Negative',
    urineBlood: 'Negative', urineBilirubin: 'Negative', urineUrobilinogen: 'Normal',
    urineNitrite: 'Negative', urineLeukocyte: 'Negative',
    urinePusCells: '', urineRbc: '', urineEpithelial: '',
    urineCasts: 'None Seen', urineCrystals: 'None Seen', urineBacteria: 'None Seen',

    // Vitamins & Cardiac
    vitaminD: '', vitaminB12: '', troponinT: '', troponinI: '',

    // Urine C/S
    urineCultureSpecimen: 'Clean Catch Mid-stream Urine',
    urineCultureGrowth: 'No Growth after 48 hrs incubation at 37°C',
    urineCultureOrganism: 'Nil',
    urineCultureColonyCount: 'Nil',
    urineCultureSensitive: '',
    urineCultureResistant: '',
    urineCultureIntermediate: '',

    // MP, Typhoid, Dengue, Hormones, Viral
    mpPf: 'Negative', mpPv: 'Negative',
    widalO: '< 1:20', widalH: '< 1:20', widalAh: '< 1:20', widalBh: '< 1:20',
    typhidotIgm: 'Not Done', typhidotIgg: 'Not Done',
    dengueNs1: 'Negative', dengueIgm: 'Negative', dengueIgg: 'Negative',
    lh: '', fsh: '', prolactin: '', psa: '',
    hiv: 'Non-Reactive', hcv: 'Non-Reactive', hbsag: 'Non-Reactive',
  };
}

function ReportForm({ onGeneratePdf, onBackHome, initialData = {} }) {
  const today = new Date().toISOString().split('T')[0];
  const isEditingExisting = Boolean(initialData && initialData.reportId);

  const [testSearch, setTestSearch] = useState('');
  const [draftRestored, setDraftRestored] = useState(() => {
    if (isEditingExisting || (initialData && initialData.selectedTests)) return false;
    try {
      return Boolean(localStorage.getItem(DRAFT_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const [formData, setFormData] = useState(() => {
    const base = buildDefaultFormData(today);
    if (!isEditingExisting && (!initialData || !initialData.selectedTests)) {
      try {
        const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft);
          if (parsed?.formData) {
            return { ...base, ...parsed.formData };
          }
        }
      } catch {
        // ignore bad draft
      }
    }
    const merged = { ...base, ...initialData };
    if (!initialData?.gender) {
      merged.gender = detectGender({ ageGender: merged.ageGender });
    }
    return merged;
  });

  const [selectedTests, setSelectedTests] = useState(() => {
    if (initialData && initialData.selectedTests) {
      return { ...EMPTY_SELECTED_TESTS, ...initialData.selectedTests };
    }
    try {
      const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        if (parsed?.selectedTests) {
          return { ...EMPTY_SELECTED_TESTS, ...parsed.selectedTests };
        }
      }
    } catch {
      // ignore
    }
    return {
      ...EMPTY_SELECTED_TESTS,
      haematology: true,
    };
  });

  // Auto-save draft for unsaved new entries
  useEffect(() => {
    if (isEditingExisting) return;
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ formData, selectedTests })
      );
    } catch {
      // ignore quota errors
    }
  }, [formData, selectedTests, isEditingExisting]);

  const activeGender = detectGender(formData);
  const ranges = useMemo(() => getRangesForGender(activeGender), [activeGender]);

  // DLC 100% check
  const dlcStats = useMemo(() => {
    const keys = ['polymorphs', 'lymphocytes', 'eosinophils', 'monocytes', 'basophils'];
    let sum = 0;
    let filledCount = 0;
    for (const k of keys) {
      const val = parseFloat(formData[k]);
      if (!isNaN(val)) {
        sum += val;
        filledCount += 1;
      }
    }
    return { sum: Math.round(sum * 10) / 10, filledCount };
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      if (name === 'ageGender') {
        newData.gender = detectGender({ ageGender: value });
      }
      return calculateIndices(newData, name);
    });
  };

  const handleGenderChange = (nextGender) => {
    setFormData((prev) => {
      const currentAge = prev.ageGender || '';
      const cleanedAge = currentAge.replace(/\/\s*(male|female|m|f)\b/i, '').trim();
      return {
        ...prev,
        gender: nextGender,
        ageGender: cleanedAge ? `${cleanedAge}/${nextGender}` : prev.ageGender,
      };
    });
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setFormData(buildDefaultFormData(today));
    setSelectedTests({ ...EMPTY_SELECTED_TESTS, haematology: true });
    setDraftRestored(false);
  };

  const handleTestSelection = (e) => {
    const { name, checked } = e.target;
    setSelectedTests((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSelectAllTests = () => {
    const allTrue = TEST_OPTIONS.reduce((acc, item) => {
      acc[item.key] = true;
      return acc;
    }, {});
    setSelectedTests(allTrue);
  };

  const handleClearAllTests = () => {
    setSelectedTests({ ...EMPTY_SELECTED_TESTS });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.sampleCollDate && formData.reportDate && formData.sampleCollDate > formData.reportDate) {
      alert('Report Date cannot be before Sample Collection Date');
      return;
    }
    const anySelected = Object.values(selectedTests).some(Boolean);
    if (!anySelected) {
      alert('Please select at least one test to generate the report.');
      return;
    }
    if (selectedTests.haematology && dlcStats.filledCount === 5 && Math.abs(dlcStats.sum - 100) > 0.1) {
      const proceed = window.confirm(
        `Warning: Differential Leucocyte Count (DLC) ka total ${dlcStats.sum}% hai (100% hona chahiye). Kya aap phir bhi report generate karna chahte hain?`
      );
      if (!proceed) return;
    }
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    onGeneratePdf({ ...formData, selectedTests });
  };

  const filteredTestOptions = TEST_OPTIONS.filter((opt) =>
    opt.label.toLowerCase().includes(testSearch.trim().toLowerCase())
  );

  const selectedCount = Object.values(selectedTests).filter(Boolean).length;

  const renderInput = (label, name, type = 'text', unit = '', placeholder = '', isRequired = true) => {
    const rangeCfg = ranges[name];
    const effectivePlaceholder = placeholder || (rangeCfg ? rangeCfg.ref : '');
    const statusInfo =
      type === 'number' && rangeCfg
        ? getFieldStatus(name, formData[name], rangeCfg.ref, rangeCfg.sanityMax)
        : { flag: null, status: null, possibleTypo: false };

    let inputStatusClass = '';
    if (statusInfo.possibleTypo) inputStatusClass = 'input-typo';
    else if (statusInfo.flag) inputStatusClass = 'input-flagged';

    return (
      <div className="form-group-grid">
        <div className="label-status-row">
          <label htmlFor={name}>{label}</label>
          {statusInfo.possibleTypo ? (
            <span className="status-mini-pill typo">Check Typo!</span>
          ) : statusInfo.status ? (
            <span className={`status-mini-pill ${statusInfo.status.toLowerCase()}`}>
              {statusInfo.status}
            </span>
          ) : null}
        </div>
        <div className="input-with-unit">
          <input
            type={type}
            id={name}
            name={name}
            value={formData[name] || ''}
            onChange={handleChange}
            className={`form-control ${inputStatusClass}`}
            placeholder={effectivePlaceholder}
            required={isRequired}
            step={type === 'number' ? 'any' : undefined}
          />
          {unit && <span className="unit-label">{unit}</span>}
        </div>
        {type === 'date' && formData[name] && (
          <span className="dmy-hint">Print Date: {formatDateDMY(formData[name])}</span>
        )}
      </div>
    );
  };

  const renderSelect = (label, name, options, isRequired = true) => (
    <div className="form-group-grid">
      <div className="label-status-row">
        <label htmlFor={name}>{label}</label>
      </div>
      <select
        id={name}
        name={name}
        value={formData[name] || ''}
        onChange={handleChange}
        className="form-control"
        required={isRequired}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="container report-form-shell">
      <div className="card">
        <div className="card-body">
          <div className="report-form-header">
            <div>
              <h2>Pathology Report Data Entry</h2>
              <p className="report-form-subtitle">
                Mistake-proof entry ({selectedCount} tests selected) &bull; Dates print in DD-MM-YYYY
              </p>
            </div>
            <div className="report-form-header-actions">
              {!isEditingExisting && (
                <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleClearDraft}>
                  Reset Form
                </button>
              )}
              {onBackHome && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={onBackHome}>
                  &larr; Dashboard
                </button>
              )}
            </div>
          </div>

          {draftRestored && !isEditingExisting && (
            <div className="draft-banner">
              <span>Unsaved draft restored automatically so your typed values aren&apos;t lost.</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearDraft}>
                Start Fresh
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <fieldset className="form-section">
              <legend>Patient Details</legend>
              <div className="grid-2-col">
                {renderInput('Patient Name', 'patientName', 'text', '', 'e.g. Rajesh Kumar')}
                {renderInput('Age/Gender (e.g. 25/F or 32/M)', 'ageGender', 'text', '', 'e.g. 32/M')}

                <div className="form-group-grid">
                  <div className="label-status-row">
                    <label>Reference Range Gender</label>
                  </div>
                  <div className="gender-toggle-row">
                    <button
                      type="button"
                      className={`gender-pill-btn ${activeGender === 'M' ? 'active' : ''}`}
                      onClick={() => handleGenderChange('M')}
                    >
                      Male (M)
                    </button>
                    <button
                      type="button"
                      className={`gender-pill-btn ${activeGender === 'F' ? 'active' : ''}`}
                      onClick={() => handleGenderChange('F')}
                    >
                      Female (F)
                    </button>
                  </div>
                </div>

                {renderInput('Patient WhatsApp No. (Optional)', 'patientPhone', 'tel', '', '10-digit mobile for WhatsApp report', false)}
                {renderInput('Referred By', 'referedBy')}
                {renderInput('Barcode No.', 'barcodeNo', 'text', '', 'e.g. BC1024')}
                {renderInput('Lab No.', 'labNo', 'text', '', 'e.g. LAB010')}
                {renderInput('Reg Date', 'regDate', 'date')}
                {renderInput('Sample Coll. Date', 'sampleCollDate', 'date')}
                {renderInput('Sample Rec. Date', 'sampleRecDate', 'date')}
                {renderInput('Report Date', 'reportDate', 'date')}
              </div>
            </fieldset>

            <fieldset className="form-section">
              <legend>Select Tests to Include ({selectedCount} / {TEST_OPTIONS.length})</legend>
              <div className="test-selector-toolbar">
                <input
                  type="text"
                  className="form-control test-filter-input"
                  placeholder="Search test name (e.g. Dengue, Vitamin D)..."
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                />
                <div className="test-toolbar-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleSelectAllTests}>
                    Select All
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearAllTests}>
                    Clear All
                  </button>
                </div>
              </div>

              <div className="test-chips-grid">
                {filteredTestOptions.map((item) => (
                  <label
                    key={item.key}
                    htmlFor={item.key}
                    className={`test-chip-label ${selectedTests[item.key] ? 'active' : ''}`}
                  >
                    <input
                      type="checkbox"
                      id={item.key}
                      name={item.key}
                      checked={Boolean(selectedTests[item.key])}
                      onChange={handleTestSelection}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* ==================== EXISTING TESTS ==================== */}
            {selectedTests.haematology && (
              <fieldset className="form-section">
                <legend>Haematology (CBC)</legend>
                <div className="grid-3-col">
                  {renderInput('Haemoglobin', 'haemoglobin', 'number', 'gm/dl')}
                  {renderInput('TLC', 'tlc', 'number', '/cumm')}
                  {renderInput('RBC', 'rbc', 'number', 'millions/cmm')}
                  {renderInput('HCT', 'hct', 'number', '%')}
                  {renderInput('MCV', 'mcv', 'number', 'fl')}
                  {renderInput('MCH', 'mch', 'number', 'pg')}
                  {renderInput('MCHC', 'mchc', 'number', 'g/dl')}
                  {renderInput('Platelet Count', 'plateletCount', 'number', 'Lacs/cumm')}
                  {renderInput('MPV', 'mpv', 'number', 'fl')}
                  {renderInput('RDW- CV', 'rdwCv', 'number', '%')}
                  {renderInput('RDW- SD', 'rdwSd', 'number', 'fl')}
                  {renderInput('PCT', 'pct', 'number', '%')}
                  {renderInput('PDW', 'pdw', 'number', 'fl')}
                </div>
                <div className="subsection-heading">
                  <span>Differential Leucocyte Count</span>
                  {dlcStats.filledCount > 0 && (
                    <span
                      className={`dlc-total-pill ${
                        Math.abs(dlcStats.sum - 100) <= 0.1 ? 'ok' : 'warn'
                      }`}
                    >
                      DLC Total: {dlcStats.sum}% {Math.abs(dlcStats.sum - 100) <= 0.1 ? '✓' : '(Should be 100%)'}
                    </span>
                  )}
                </div>
                <div className="grid-3-col">
                  {renderInput('Polymorphs', 'polymorphs', 'number', '%')}
                  {renderInput('Lymphocytes', 'lymphocytes', 'number', '%')}
                  {renderInput('Eosinophils', 'eosinophils', 'number', '%')}
                  {renderInput('Monocytes', 'monocytes', 'number', '%')}
                  {renderInput('Basophils', 'basophils', 'number', '%')}
                </div>
              </fieldset>
            )}

            {selectedTests.hba1c && (
              <fieldset className="form-section">
                <legend>HbA1c (Glycated hemoglobin)</legend>
                <div className="grid-3-col">
                  {renderInput('Glycosylated Hb (HbA1c)', 'hba1c', 'number', '%')}
                  {renderInput('Average Glucose (Auto)', 'averageGlucose', 'number', 'mg/dl')}
                </div>
              </fieldset>
            )}

            {selectedTests.fastingSugar && (
              <fieldset className="form-section">
                <legend>Glucose (Fasting &amp; PP)</legend>
                <div className="grid-3-col">
                  {renderInput('Blood Sugar Fasting', 'fastingSugar', 'number', 'mg/dL')}
                  {renderInput('Blood Sugar (PP)', 'sugarPp', 'number', 'mg/dL')}
                </div>
              </fieldset>
            )}

            {selectedTests.randomSugar && (
              <fieldset className="form-section">
                <legend>Glucose Random</legend>
                <div className="grid-3-col">
                  {renderInput('Blood Sugar Random', 'sugarRandom', 'number', 'mg/dL')}
                </div>
              </fieldset>
            )}

            {selectedTests.lipidProfile && (
              <fieldset className="form-section">
                <legend>Lipid Profile</legend>
                <div className="grid-3-col">
                  {renderInput('Cholesterol', 'cholesterol', 'number', 'mg/dl')}
                  {renderInput('Triglyceride', 'triglyceride', 'number', 'mg/dl')}
                  {renderInput('HDL-Cholesterol', 'hdl', 'number', 'mg/dL')}
                  {renderInput('LDL Cholesterol', 'ldl', 'number', 'mg/dl')}
                  {renderInput('VLDL Cholesterol (Auto)', 'vldl', 'number', 'mg/dl')}
                </div>
              </fieldset>
            )}

            {selectedTests.liverPanel && (
              <fieldset className="form-section">
                <legend>Liver Panel (LFT)</legend>
                <div className="grid-3-col">
                  {renderInput('Total Bilirubin', 'totalBilirubin', 'number', 'mg/dl')}
                  {renderInput('Direct Bilirubin', 'directBilirubin', 'number', 'mg/dl')}
                  {renderInput('Indirect Bilirubin (Auto)', 'indirectBilirubin', 'number', 'mg/dL')}
                  {renderInput('SGOT (AST)', 'sgot', 'number', 'IU/L')}
                  {renderInput('SGPT (ALT)', 'sgpt', 'number', 'IU/L')}
                  {renderInput('Alk. Phosphatase', 'alkPhosphatase', 'number', 'IU/L')}
                  {renderInput('Total Protein', 'tProtein', 'number', 'gm/dl')}
                  {renderInput('Sr. Albumin', 'albumin', 'number', 'gm/dL')}
                </div>
              </fieldset>
            )}

            {selectedTests.thyroid && (
              <fieldset className="form-section">
                <legend>Thyroid Profile-I</legend>
                <div className="grid-3-col">
                  {renderInput('T3', 't3', 'number', 'ng/dl')}
                  {renderInput('T4', 't4', 'number', 'ug/dl')}
                  {renderInput('TSH', 'tsh', 'number', 'uIU/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.tshOnly && (
              <fieldset className="form-section">
                <legend>TSH Only</legend>
                <div className="grid-3-col">
                  {renderInput('TSH', 'tsh', 'number', 'uIU/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.ironPanel && (
              <fieldset className="form-section">
                <legend>Iron Panel Basic</legend>
                <div className="grid-3-col">
                  {renderInput('Iron', 'iron', 'number', 'ug/dl')}
                  {renderInput('UIBC', 'uibc', 'number', 'ug/dL')}
                  {renderInput('TIBC', 'tibc', 'number', 'ug/dL')}
                  {renderInput('Transferrin Saturation', 'transferrinSat', 'number', '%')}
                </div>
              </fieldset>
            )}

            {selectedTests.kidneyPanel && (
              <fieldset className="form-section">
                <legend>Kidney Panel-2</legend>
                <div className="grid-3-col">
                  {renderInput('Blood Urea', 'bloodUrea', 'number', 'mg/dL')}
                  {renderInput('Serum Creatinine', 'creatinine', 'number', 'mg/dL')}
                  {renderInput('Uric Acid', 'uricAcid', 'number', 'mg/dl')}
                  {renderInput('Sodium', 'sodium', 'number', 'mmol/L')}
                  {renderInput('Potassium', 'potassium', 'number', 'mmol/L')}
                  {renderInput('Calcium', 'calcium', 'number', 'mg/dL')}
                </div>
              </fieldset>
            )}

            {/* ==================== 15 DIAGNOSTIC TESTS ==================== */}
            {selectedTests.freeThyroid && (
              <fieldset className="form-section">
                <legend>Free Thyroid Profile (Free T3, FT4, TSH)</legend>
                <div className="grid-3-col">
                  {renderInput('Free T3 (FT3)', 'freeT3', 'number', 'pg/mL')}
                  {renderInput('Free T4 (FT4)', 'freeT4', 'number', 'ng/dL')}
                  {renderInput('TSH', 'freeTsh', 'number', 'uIU/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.vitaminD && (
              <fieldset className="form-section">
                <legend>Vitamin D (25-Hydroxy)</legend>
                <div className="grid-3-col">
                  {renderInput('25-OH Vitamin D', 'vitaminD', 'number', 'ng/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.vitaminB12 && (
              <fieldset className="form-section">
                <legend>Vitamin B12</legend>
                <div className="grid-3-col">
                  {renderInput('Vitamin B12 (Cyanocobalamin)', 'vitaminB12', 'number', 'pg/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.troponinT && (
              <fieldset className="form-section">
                <legend>Troponin T</legend>
                <div className="grid-3-col">
                  {renderInput('Troponin T (cTnT)', 'troponinT', 'text', 'ng/mL', '< 0.014 or Negative')}
                </div>
              </fieldset>
            )}

            {selectedTests.troponinI && (
              <fieldset className="form-section">
                <legend>Troponin I</legend>
                <div className="grid-3-col">
                  {renderInput('Troponin I (cTnI)', 'troponinI', 'text', 'ng/mL', '< 0.04 or Negative')}
                </div>
              </fieldset>
            )}

            {selectedTests.lh && (
              <fieldset className="form-section">
                <legend>LH (Luteinizing Hormone)</legend>
                <div className="grid-3-col">
                  {renderInput('Luteinizing Hormone (LH)', 'lh', 'number', 'IU/L')}
                </div>
              </fieldset>
            )}

            {selectedTests.fsh && (
              <fieldset className="form-section">
                <legend>FSH (Follicle Stimulating Hormone)</legend>
                <div className="grid-3-col">
                  {renderInput('Follicle Stimulating Hormone (FSH)', 'fsh', 'number', 'IU/L')}
                </div>
              </fieldset>
            )}

            {selectedTests.prolactin && (
              <fieldset className="form-section">
                <legend>Prolactin</legend>
                <div className="grid-3-col">
                  {renderInput('Serum Prolactin', 'prolactin', 'number', 'ng/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.psa && (
              <fieldset className="form-section">
                <legend>PSA (Prostate Specific Antigen)</legend>
                <div className="grid-3-col">
                  {renderInput('PSA (Total)', 'psa', 'number', 'ng/mL')}
                </div>
              </fieldset>
            )}

            {selectedTests.urineRm && (
              <fieldset className="form-section">
                <legend>Urine R/M (Routine &amp; Microscopy)</legend>
                <h4 className="subsection-heading">Physical Examination</h4>
                <div className="grid-3-col">
                  {renderInput('Colour', 'urineColour', 'text', '', 'Pale Yellow')}
                  {renderInput('Appearance', 'urineAppearance', 'text', '', 'Clear')}
                  {renderInput('Specific Gravity', 'urineSpGravity', 'text', '', '1.003-1.030')}
                  {renderInput('pH', 'urinePh', 'text', '', '4.5-8.0')}
                </div>
                <h4 className="subsection-heading">Chemical Examination</h4>
                <div className="grid-3-col">
                  {renderSelect('Protein (Albumin)', 'urineProtein', ['Negative', 'Trace', '+', '++', '+++', '++++'])}
                  {renderSelect('Glucose (Sugar)', 'urineGlucose', ['Negative', 'Trace', '+', '++', '+++', '++++'])}
                  {renderSelect('Ketone Bodies', 'urineKetone', ['Negative', 'Trace', 'Positive'])}
                  {renderSelect('Blood / Haemoglobin', 'urineBlood', ['Negative', 'Trace', 'Positive'])}
                  {renderSelect('Bilirubin', 'urineBilirubin', ['Negative', 'Positive'])}
                  {renderInput('Urobilinogen', 'urineUrobilinogen', 'text', 'mg/dL', 'Normal')}
                  {renderSelect('Nitrite', 'urineNitrite', ['Negative', 'Positive'])}
                  {renderSelect('Leukocyte Esterase', 'urineLeukocyte', ['Negative', 'Trace', 'Positive'])}
                </div>
                <h4 className="subsection-heading">Microscopic Examination</h4>
                <div className="grid-3-col">
                  {renderInput('Pus Cells', 'urinePusCells', 'text', '/HPF', '0-5')}
                  {renderInput('Red Blood Cells (RBC)', 'urineRbc', 'text', '/HPF', '0-2')}
                  {renderInput('Epithelial Cells', 'urineEpithelial', 'text', '/HPF', '0-5')}
                  {renderInput('Casts', 'urineCasts', 'text', '/LPF', 'None Seen', false)}
                  {renderInput('Crystals', 'urineCrystals', 'text', '', 'None Seen', false)}
                  {renderInput('Bacteria / Yeast', 'urineBacteria', 'text', '', 'None Seen', false)}
                </div>
              </fieldset>
            )}

            {selectedTests.urineCulture && (
              <fieldset className="form-section">
                <legend>Urine C/S (Culture &amp; Sensitivity)</legend>
                <div className="grid-2-col">
                  {renderInput('Specimen', 'urineCultureSpecimen', 'text', '', 'Mid-stream Urine')}
                  {renderInput('Culture Result / Growth', 'urineCultureGrowth', 'text', '', 'No Growth / Significant Growth')}
                  {renderInput('Organism Isolated', 'urineCultureOrganism', 'text', '', 'Nil or e.g. Escherichia coli', false)}
                  {renderInput('Colony Count', 'urineCultureColonyCount', 'text', 'CFU/mL', 'e.g. >10^5 CFU/mL or Nil', false)}
                  {renderInput('Sensitive Antibiotics', 'urineCultureSensitive', 'text', '', 'e.g. Nitrofurantoin, Amikacin', false)}
                  {renderInput('Resistant Antibiotics', 'urineCultureResistant', 'text', '', 'e.g. Ciprofloxacin, Norfloxacin', false)}
                  {renderInput('Intermediate Antibiotics', 'urineCultureIntermediate', 'text', '', 'Optional', false)}
                </div>
              </fieldset>
            )}

            {selectedTests.mpCard && (
              <fieldset className="form-section">
                <legend>MP Card Test (Malaria Antigen)</legend>
                <div className="grid-2-col">
                  {renderSelect('Plasmodium falciparum (Pf)', 'mpPf', ['Negative', 'Positive'])}
                  {renderSelect('Plasmodium vivax (Pv)', 'mpPv', ['Negative', 'Positive'])}
                </div>
              </fieldset>
            )}

            {selectedTests.typhoid && (
              <fieldset className="form-section">
                <legend>Typhoid (Widal / Typhidot)</legend>
                <div className="grid-3-col">
                  {renderInput('Salmonella typhi "O"', 'widalO', 'text', '', 'e.g. < 1:20 or 1:160')}
                  {renderInput('Salmonella typhi "H"', 'widalH', 'text', '', 'e.g. < 1:20 or 1:160')}
                  {renderInput('Salmonella paratyphi "AH"', 'widalAh', 'text', '', 'e.g. < 1:20')}
                  {renderInput('Salmonella paratyphi "BH"', 'widalBh', 'text', '', 'e.g. < 1:20')}
                  {renderSelect('Typhidot IgM', 'typhidotIgm', ['Not Done', 'Negative', 'Positive'], false)}
                  {renderSelect('Typhidot IgG', 'typhidotIgg', ['Not Done', 'Negative', 'Positive'], false)}
                </div>
              </fieldset>
            )}

            {selectedTests.dengue && (
              <fieldset className="form-section">
                <legend>Dengue Serology (NS1, IgM, IgG)</legend>
                <div className="grid-3-col">
                  {renderSelect('Dengue NS1 Antigen', 'dengueNs1', ['Negative', 'Positive'])}
                  {renderSelect('Dengue IgM Antibody', 'dengueIgm', ['Negative', 'Positive'])}
                  {renderSelect('Dengue IgG Antibody', 'dengueIgg', ['Negative', 'Positive'])}
                </div>
              </fieldset>
            )}

            {selectedTests.viralMarker && (
              <fieldset className="form-section">
                <legend>Viral Marker (HIV, HCV, HBsAg)</legend>
                <div className="grid-3-col">
                  {renderSelect('HIV I & II', 'hiv', ['Non-Reactive', 'Reactive'])}
                  {renderSelect('HCV (Hepatitis C Virus)', 'hcv', ['Non-Reactive', 'Reactive'])}
                  {renderSelect('HBsAg (Hepatitis B)', 'hbsag', ['Non-Reactive', 'Reactive'])}
                </div>
              </fieldset>
            )}

            <div className="submit-bar">
              <button type="submit" className="btn btn-primary submit-primary-btn">
                Preview &amp; Generate PDF Report
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReportForm;
