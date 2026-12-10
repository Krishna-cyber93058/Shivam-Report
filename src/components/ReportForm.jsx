import { useState } from 'react';
import { calculateIndices } from '../utils/calculations';
import './ReportForm.css';

const TEST_OPTIONS = [
  // Existing 10 panels (unchanged)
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

  // New 15 tests from diagnostic list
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

function ReportForm({ onGeneratePdf, onBackHome, initialData = {} }) {
  const today = new Date().toISOString().split('T')[0];

  const [testSearch, setTestSearch] = useState('');

  const [formData, setFormData] = useState({
    // Patient Details
    patientName: '', ageGender: '', referedBy: 'SELF', barcodeNo: '', labNo: '',
    reportDate: today, sampleRecDate: today, sampleCollDate: today, regDate: today,

    // Haematology (Existing)
    haemoglobin: '', tlc: '', rbc: '', hct: '', mcv: '', mch: '', mchc: '',
    polymorphs: '', lymphocytes: '', eosinophils: '', monocytes: '', basophils: '',
    absNeutrophil: '', absLymphocyte: '', absEosinophil: '', absMonocyte: '', absBasophil: '',
    plateletCount: '', mpv: '', pdw: '', pct: '', rdwCv: '', rdwSd: '',
    mentzerIndex: '', rdwi: '', greenKingIndex: '', nlr: '', lmr: '', plr: '',

    // Biochemistry - Diabetes (Existing)
    hba1c: '', averageGlucose: '', fastingSugar: '', sugarPp: '', sugarRandom: '',

    // Lipid Profile (Existing)
    cholesterol: '', triglyceride: '', hdl: '', ldl: '', vldl: '',
    ldlHdlRatio: '', hdlLdlRatio: '', cholHdlRatio: '', nonHdlCholesterol: '',

    // Liver Panel (Existing)
    totalBilirubin: '', directBilirubin: '', indirectBilirubin: '',
    sgot: '', sgpt: '', alkPhosphatase: '', tProtein: '', albumin: '', globulin: '',
    agRatio: '', gammaGt: '', sgotSgptRatio: '',

    // Thyroid (Existing)
    t3: '', t4: '', tsh: '',

    // Iron Panel (Existing)
    iron: '', tibc: '', uibc: '', transferrinSat: '',

    // Kidney Panel (Existing)
    bloodUrea: '', creatinine: '', uricAcid: '', sodium: '', potassium: '', chloride: '',
    calcium: '', phosphorus: '', bun: '', bunCreatinineRatio: '', ureaCreatinineRatio: '', egfr: '',

    // New #25: Free Thyroid
    freeT3: '', freeT4: '', freeTsh: '',

    // New #11: Urine R/M
    urineColour: 'Pale Yellow', urineAppearance: 'Clear', urineSpGravity: '1.015', urinePh: '6.0',
    urineProtein: 'Negative', urineGlucose: 'Negative', urineKetone: 'Negative',
    urineBlood: 'Negative', urineBilirubin: 'Negative', urineUrobilinogen: 'Normal',
    urineNitrite: 'Negative', urineLeukocyte: 'Negative',
    urinePusCells: '', urineRbc: '', urineEpithelial: '',
    urineCasts: 'None Seen', urineCrystals: 'None Seen', urineBacteria: 'None Seen',

    // New #12 & #13: Vitamins
    vitaminD: '', vitaminB12: '',

    // New #14 & #15: Cardiac Troponins
    troponinT: '', troponinI: '',

    // New #16: Urine C/S (Culture)
    urineCultureSpecimen: 'Clean Catch Mid-stream Urine',
    urineCultureGrowth: 'No Growth after 48 hrs incubation at 37°C',
    urineCultureOrganism: 'Nil',
    urineCultureColonyCount: 'Nil',
    urineCultureSensitive: '',
    urineCultureResistant: '',
    urineCultureIntermediate: '',

    // New #17: MP Card Test
    mpPf: 'Negative', mpPv: 'Negative',

    // New #18: Typhoid (Widal / Typhidot)
    widalO: '< 1:20', widalH: '< 1:20', widalAh: '< 1:20', widalBh: '< 1:20',
    typhidotIgm: 'Not Done', typhidotIgg: 'Not Done',

    // New #19: Dengue
    dengueNs1: 'Negative', dengueIgm: 'Negative', dengueIgg: 'Negative',

    // New #20, #21, #22, #23: Hormones & PSA
    lh: '', fsh: '', prolactin: '', psa: '',

    // New #24: Viral Marker
    hiv: 'Non-Reactive', hcv: 'Non-Reactive', hbsag: 'Non-Reactive',

    ...initialData,
  });

  const [selectedTests, setSelectedTests] = useState(() => {
    if (initialData.selectedTests) {
      return { ...EMPTY_SELECTED_TESTS, ...initialData.selectedTests };
    }
    return {
      ...EMPTY_SELECTED_TESTS,
      haematology: true,
    };
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      return calculateIndices(newData);
    });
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
    onGeneratePdf({ ...formData, selectedTests });
  };

  const filteredTestOptions = TEST_OPTIONS.filter((opt) =>
    opt.label.toLowerCase().includes(testSearch.trim().toLowerCase())
  );

  const selectedCount = Object.values(selectedTests).filter(Boolean).length;

  const renderInput = (label, name, type = 'text', unit = '', placeholder = '', isRequired = true) => (
    <div className="form-group-grid">
      <label htmlFor={name}>{label}</label>
      <div className="input-with-unit">
        <input
          type={type}
          id={name}
          name={name}
          value={formData[name] || ''}
          onChange={handleChange}
          className="form-control"
          placeholder={placeholder}
          required={isRequired}
          step={type === 'number' ? 'any' : undefined}
        />
        {unit && <span className="unit-label">{unit}</span>}
      </div>
    </div>
  );

  const renderSelect = (label, name, options, isRequired = true) => (
    <div className="form-group-grid">
      <label htmlFor={name}>{label}</label>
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
                Fill patient details, select tests ({selectedCount} selected), and generate PDF with QR verification
              </p>
            </div>
            {onBackHome && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onBackHome}>
                &larr; Back to Home
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <fieldset className="form-section">
              <legend>Patient Details</legend>
              <div className="grid-2-col">
                {renderInput('Patient Name', 'patientName', 'text', '', 'e.g. Rajesh Kumar')}
                {renderInput('Age/Gender (e.g. 55 Y 0 M / M)', 'ageGender', 'text', '', 'e.g. 32 Y 0 M / M')}
                {renderInput('Referred By', 'referedBy')}
                {renderInput('Barcode No.', 'barcodeNo', 'text', '', 'e.g. BC1024')}
                {renderInput('Lab No.', 'labNo', 'text', '', 'e.g. LAB-2026-01')}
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

            {/* ==================== EXISTING TESTS (UNCHANGED) ==================== */}
            {selectedTests.haematology && (
              <fieldset className="form-section">
                <legend>Haematology (CBC)</legend>
                <div className="grid-3-col">
                  {renderInput('Haemoglobin', 'haemoglobin', 'number', 'gm/dl', '13.0-17.0')}
                  {renderInput('TLC', 'tlc', 'number', '/cumm', '4000-10000')}
                  {renderInput('RBC', 'rbc', 'number', 'millions/cmm', '4.5-5.5')}
                  {renderInput('HCT', 'hct', 'number', '%', '40-50')}
                  {renderInput('MCV', 'mcv', 'number', 'fl', '83-101')}
                  {renderInput('MCH', 'mch', 'number', 'pg', '27-32')}
                  {renderInput('MCHC', 'mchc', 'number', 'g/dl', '31.5-34.5')}
                  {renderInput('Platelet Count', 'plateletCount', 'number', 'Lacs/cumm', '1.5-4.5')}
                  {renderInput('MPV', 'mpv', 'number', 'fl', '7.0-12.0')}
                  {renderInput('RDW- CV', 'rdwCv', 'number', '%', '11.6-14.0')}
                  {renderInput('RDW- SD', 'rdwSd', 'number', 'fl', '35-56')}
                  {renderInput('PCT', 'pct', 'number', '%', '0.10-0.28')}
                  {renderInput('PDW', 'pdw', 'number', 'fl', '9.0-17.0')}
                </div>
                <h4 className="subsection-heading">Differential Leucocyte Count</h4>
                <div className="grid-3-col">
                  {renderInput('Polymorphs', 'polymorphs', 'number', '%', '40-80')}
                  {renderInput('Lymphocytes', 'lymphocytes', 'number', '%', '20-40')}
                  {renderInput('Eosinophils', 'eosinophils', 'number', '%', '1-6')}
                  {renderInput('Monocytes', 'monocytes', 'number', '%', '2-10')}
                  {renderInput('Basophils', 'basophils', 'number', '%', '0-1')}
                </div>
              </fieldset>
            )}

            {selectedTests.hba1c && (
              <fieldset className="form-section">
                <legend>HbA1c (Glycated hemoglobin)</legend>
                <div className="grid-3-col">
                  {renderInput('Glycosylated Hb (HbA1c)', 'hba1c', 'number', '%', '< 5.7')}
                  {renderInput('Average Glucose', 'averageGlucose', 'number', 'mg/dl', '73-140')}
                </div>
              </fieldset>
            )}

            {selectedTests.fastingSugar && (
              <fieldset className="form-section">
                <legend>Glucose (Fasting &amp; PP)</legend>
                <div className="grid-3-col">
                  {renderInput('Blood Sugar Fasting', 'fastingSugar', 'number', 'mg/dL', '70-100')}
                  {renderInput('Blood Sugar (PP)', 'sugarPp', 'number', 'mg/dL', '<140')}
                </div>
              </fieldset>
            )}

            {selectedTests.randomSugar && (
              <fieldset className="form-section">
                <legend>Glucose Random</legend>
                <div className="grid-3-col">
                  {renderInput('Blood Sugar Random', 'sugarRandom', 'number', 'mg/dL', '<140')}
                </div>
              </fieldset>
            )}

            {selectedTests.lipidProfile && (
              <fieldset className="form-section">
                <legend>Lipid Profile</legend>
                <div className="grid-3-col">
                  {renderInput('Cholesterol', 'cholesterol', 'number', 'mg/dl', '<200')}
                  {renderInput('Triglyceride', 'triglyceride', 'number', 'mg/dl', '<150')}
                  {renderInput('HDL-Cholesterol', 'hdl', 'number', 'mg/dL', '40-60')}
                  {renderInput('LDL Cholesterol', 'ldl', 'number', 'mg/dl', '0-100')}
                  {renderInput('VLDL Cholesterol', 'vldl', 'number', 'mg/dl', '5 - 40')}
                </div>
              </fieldset>
            )}

            {selectedTests.liverPanel && (
              <fieldset className="form-section">
                <legend>Liver Panel (LFT)</legend>
                <div className="grid-3-col">
                  {renderInput('Total Bilirubin', 'totalBilirubin', 'number', 'mg/dl', '0.0-1.2')}
                  {renderInput('Direct Bilirubin', 'directBilirubin', 'number', 'mg/dl', '0.0-0.3')}
                  {renderInput('Indirect Bilirubin', 'indirectBilirubin', 'number', 'mg/dL', '0.2-0.7')}
                  {renderInput('SGOT (AST)', 'sgot', 'number', 'IU/L', '0-40')}
                  {renderInput('SGPT (ALT)', 'sgpt', 'number', 'IU/L', '0-41')}
                  {renderInput('Alk. Phosphatase', 'alkPhosphatase', 'number', 'IU/L', '40-129')}
                  {renderInput('Total Protein', 'tProtein', 'number', 'gm/dl', '6.4-8.3')}
                  {renderInput('Sr. Albumin', 'albumin', 'number', 'gm/dL', '3.5-5.2')}
                </div>
              </fieldset>
            )}

            {selectedTests.thyroid && (
              <fieldset className="form-section">
                <legend>Thyroid Profile-I</legend>
                <div className="grid-3-col">
                  {renderInput('T3', 't3', 'number', 'ng/dl', '80-200')}
                  {renderInput('T4', 't4', 'number', 'ug/dl', '5.1-14.1')}
                  {renderInput('TSH', 'tsh', 'number', 'uIU/mL', '0.13-6.33')}
                </div>
              </fieldset>
            )}

            {selectedTests.tshOnly && (
              <fieldset className="form-section">
                <legend>TSH Only</legend>
                <div className="grid-3-col">
                  {renderInput('TSH', 'tsh', 'number', 'uIU/mL', '0.13-6.33')}
                </div>
              </fieldset>
            )}

            {selectedTests.ironPanel && (
              <fieldset className="form-section">
                <legend>Iron Panel Basic</legend>
                <div className="grid-3-col">
                  {renderInput('Iron', 'iron', 'number', 'ug/dl', '59–158')}
                  {renderInput('UIBC', 'uibc', 'number', 'ug/dL', '63 - 433')}
                  {renderInput('TIBC', 'tibc', 'number', 'ug/dL', '250 - 400')}
                  {renderInput('Transferrin Saturation', 'transferrinSat', 'number', '%', '15-55')}
                </div>
              </fieldset>
            )}

            {selectedTests.kidneyPanel && (
              <fieldset className="form-section">
                <legend>Kidney Panel-2</legend>
                <div className="grid-3-col">
                  {renderInput('Blood Urea', 'bloodUrea', 'number', 'mg/dL', '21-40.0')}
                  {renderInput('Serum Creatinine', 'creatinine', 'number', 'mg/dL', '0.7-1.2')}
                  {renderInput('Uric Acid', 'uricAcid', 'number', 'mg/dl', '3.4 - 7.0')}
                  {renderInput('Sodium', 'sodium', 'number', 'mmol/L', '136-145')}
                  {renderInput('Potassium', 'potassium', 'number', 'mmol/L', '3.7-5.5')}
                  {renderInput('Calcium', 'calcium', 'number', 'mg/dL', '8.6-10.0')}
                </div>
              </fieldset>
            )}

            {/* ==================== NEW 15 TESTS ==================== */}
            {selectedTests.freeThyroid && (
              <fieldset className="form-section">
                <legend>Free Thyroid Profile (Free T3, FT4, TSH)</legend>
                <div className="grid-3-col">
                  {renderInput('Free T3 (FT3)', 'freeT3', 'number', 'pg/mL', '2.0-4.4')}
                  {renderInput('Free T4 (FT4)', 'freeT4', 'number', 'ng/dL', '0.93-1.7')}
                  {renderInput('TSH', 'freeTsh', 'number', 'uIU/mL', '0.4-4.5')}
                </div>
              </fieldset>
            )}

            {selectedTests.vitaminD && (
              <fieldset className="form-section">
                <legend>Vitamin D (25-Hydroxy)</legend>
                <div className="grid-3-col">
                  {renderInput('25-OH Vitamin D', 'vitaminD', 'number', 'ng/mL', '30-100')}
                </div>
              </fieldset>
            )}

            {selectedTests.vitaminB12 && (
              <fieldset className="form-section">
                <legend>Vitamin B12</legend>
                <div className="grid-3-col">
                  {renderInput('Vitamin B12 (Cyanocobalamin)', 'vitaminB12', 'number', 'pg/mL', '200-900')}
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
                  {renderInput('Luteinizing Hormone (LH)', 'lh', 'number', 'IU/L', '1.5-9.3 / 2.4-12.6')}
                </div>
              </fieldset>
            )}

            {selectedTests.fsh && (
              <fieldset className="form-section">
                <legend>FSH (Follicle Stimulating Hormone)</legend>
                <div className="grid-3-col">
                  {renderInput('Follicle Stimulating Hormone (FSH)', 'fsh', 'number', 'IU/L', '1.4-18.1 / 3.5-12.5')}
                </div>
              </fieldset>
            )}

            {selectedTests.prolactin && (
              <fieldset className="form-section">
                <legend>Prolactin</legend>
                <div className="grid-3-col">
                  {renderInput('Serum Prolactin', 'prolactin', 'number', 'ng/mL', '2.1-17.7 / 2.8-29.2')}
                </div>
              </fieldset>
            )}

            {selectedTests.psa && (
              <fieldset className="form-section">
                <legend>PSA (Prostate Specific Antigen)</legend>
                <div className="grid-3-col">
                  {renderInput('PSA (Total)', 'psa', 'number', 'ng/mL', '< 4.0')}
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
