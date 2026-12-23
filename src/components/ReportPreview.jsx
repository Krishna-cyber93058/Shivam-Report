import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  buildReportQrUrl,
  encodeReportParam,
  encodeReportSync,
  ensureReportId,
} from '../utils/reportSharing';
import {
  detectGender,
  formatDateDMY,
  getFieldStatus,
  getRangesForGender,
} from '../utils/referenceRanges';
import './ReportPreview.css';

const MARGIN_STORAGE_KEY = 'accuprobe_letterhead_margins_cm_v1';

function ReportPreview({ data, onBack, onBackHome, isPublicView = false, onStaffLogin }) {
  const reportId = useMemo(() => ensureReportId(data), [data]);
  const gender = useMemo(() => detectGender(data), [data]);
  const ranges = useMemo(() => getRangesForGender(gender), [gender]);

  const [compactMode, setCompactMode] = useState(true);
  const [showSignature, setShowSignature] = useState(true);
  const [withHeader, setWithHeader] = useState(() => Boolean(isPublicView));

  const [margins, setMargins] = useState(() => {
    try {
      const saved = localStorage.getItem(MARGIN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          topCm: parsed.topCm !== undefined ? Number(parsed.topCm) : 2.6,
          bottomCm: parsed.bottomCm !== undefined ? Number(parsed.bottomCm) : 3.6,
        };
      }
    } catch {
      // ignore
    }
    return { topCm: 2.6, bottomCm: 3.6 };
  });

  const updateMargin = (key, val) => {
    const parsed = parseFloat(val);
    const num = isNaN(parsed) ? 0 : Math.max(0, Math.min(8, parsed));
    setMargins((prev) => {
      const next = { ...prev, [key]: num };
      try {
        localStorage.setItem(MARGIN_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const initialShareUrl = useMemo(() => {
    try {
      const syncParam = encodeReportSync({ ...data, reportId });
      return buildReportQrUrl(syncParam, reportId);
    } catch {
      return buildReportQrUrl(null, reportId);
    }
  }, [data, reportId]);

  const [compressedLink, setCompressedLink] = useState(null);
  const [copied, setCopied] = useState(false);

  const shareUrl = compressedLink?.key === initialShareUrl ? compressedLink.url : initialShareUrl;

  useEffect(() => {
    let active = true;

    encodeReportParam({ ...data, reportId }).then((compressedParam) => {
      if (active && compressedParam) {
        setCompressedLink({
          key: initialShareUrl,
          url: buildReportQrUrl(compressedParam, reportId),
        });
      }
    });

    return () => {
      active = false;
    };
  }, [data, reportId, initialShareUrl]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyReportLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert(shareUrl);
    }
  };

  const whatsappReportUrl = useMemo(() => {
    const cleanPhone = String(data.patientPhone || '').replace(/\D/g, '');
    const targetPrefix =
      cleanPhone.length === 10
        ? `https://wa.me/91${cleanPhone}`
        : cleanPhone.length > 10
        ? `https://wa.me/${cleanPhone}`
        : 'https://wa.me/';
    const msg = `Namaste ${data.patientName || ''},\nAapki Pathology Lab Report ready hai.\nReport ID: ${reportId}\nReport Date: ${formatDateDMY(
      data.reportDate
    )}\n\nDigital Report Link:\n${shareUrl}`;
    return `${targetPrefix}?text=${encodeURIComponent(msg)}`;
  }, [data.patientName, data.patientPhone, data.reportDate, reportId, shareUrl]);

  const renderRow = (testName, value, unit, refRange, fieldKey = '') => {
    const { flag } = getFieldStatus(fieldKey, value, refRange);
    return (
      <tr className="report-row">
        <td className="col-test" style={{ padding: '4px 0' }}>{testName}</td>
        <td
          className="col-result"
          style={{
            padding: '4px 0',
            fontWeight: flag ? 'bold' : 'normal',
            color: 'inherit',
          }}
        >
          {value || '-'}
        </td>
        <td className="col-unit" style={{ padding: '4px 0' }}>{unit}</td>
        <td className="col-ref" style={{ padding: '4px 0' }}>{refRange}</td>
      </tr>
    );
  };

  const isSelected = (key) => (!data.selectedTests ? true : Boolean(data.selectedTests[key]));
  const isNewSelected = (key) => Boolean(data.selectedTests && data.selectedTests[key]);

  // Build individual test blocks with department & approximate row-unit height
  const testBlocks = [];

  if (isSelected('haematology')) {
    testBlocks.push({
      key: 'haematology',
      department: 'DEPARTMENT OF HAEMATOLOGY',
      units: 24,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Complete Blood Count (CBC)</div>
              <div className="test-method-line">Specimen: EDTA Whole Blood &nbsp;|&nbsp; Method: Automated Hematology Analyzer &amp; Microscopy</div>
            </td>
          </tr>
          {renderRow('Haemoglobin', data.haemoglobin, 'gm/dl', ranges.haemoglobin.ref, 'haemoglobin')}
          {renderRow('TLC (Total Leucocyte Count)', data.tlc, '/cumm', ranges.tlc.ref, 'tlc')}

          <tr><td colSpan="4"><div className="test-group-subtitle mt-2">DIFFERENTIAL LEUCOCYTE COUNT</div></td></tr>
          {renderRow('Polymorphs', data.polymorphs, '%', '40-80', 'polymorphs')}
          {renderRow('Lymphocytes', data.lymphocytes, '%', '20-40', 'lymphocytes')}
          {renderRow('Eosinophils', data.eosinophils, '%', '1-6', 'eosinophils')}
          {renderRow('Monocytes', data.monocytes, '%', '2-10', 'monocytes')}
          {renderRow('Basophils', data.basophils, '%', '0-1', 'basophils')}

          {renderRow('RBC', data.rbc, 'millions/cmm', ranges.rbc.ref, 'rbc')}
          {renderRow('HCT', data.hct, '%', ranges.hct.ref, 'hct')}
          {renderRow('MCV', data.mcv, 'fl', '83-101', 'mcv')}
          {renderRow('MCH', data.mch, 'pg', '27-32', 'mch')}
          {renderRow('MCHC', data.mchc, 'g/dl', '31.5-34.5', 'mchc')}
          {renderRow('Platelet Count', data.plateletCount, 'Lacs/cumm', '1.5-4.5', 'plateletCount')}
          {renderRow('MPV', data.mpv, 'fl', '7.0-12.0', 'mpv')}
          {renderRow('RDW- CV', data.rdwCv, '%', '11.6-14.0', 'rdwCv')}
          {renderRow('RDW- SD', data.rdwSd, 'fl', '35-56', 'rdwSd')}
          {renderRow('PCT', data.pct, '%', '0.10-0.28', 'pct')}
          {renderRow('PDW', data.pdw, 'fl', '9.0-17.0', 'pdw')}
        </>
      ),
    });
  }

  if (isSelected('hba1c')) {
    testBlocks.push({
      key: 'hba1c',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 5,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">HbA1c (Glycated Hemoglobin)</div>
              <div className="test-method-line">Specimen: EDTA Whole Blood &nbsp;|&nbsp; Method: HPLC / Immunoturbidimetry</div>
            </td>
          </tr>
          {renderRow('Glycosylated Hb (HbA1c)', data.hba1c, '%', 'Non Diabetic: < 5.7', 'hba1c')}
          {renderRow('Average Glucose (eAG)', data.averageGlucose, 'mg/dl', '73-140', 'averageGlucose')}
          <tr><td colSpan="4"><div className="report-note">ADA Guidelines: Normal &lt; 5.7% &nbsp;|&nbsp; Pre-Diabetic: 5.7 – 6.4% &nbsp;|&nbsp; Diabetic: &ge; 6.5%</div></td></tr>
        </>
      ),
    });
  }

  if (isSelected('fastingSugar')) {
    testBlocks.push({
      key: 'fastingSugar',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 4,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Glucose (Fasting &amp; PP)</div>
              <div className="test-method-line">Specimen: Fluoride Plasma &nbsp;|&nbsp; Method: GOD-POD Enzymatic</div>
            </td>
          </tr>
          {renderRow('Blood Sugar Fasting', data.fastingSugar, 'mg/dL', '70-100', 'fastingSugar')}
          {renderRow('Blood Sugar (PP)', data.sugarPp, 'mg/dL', '<140', 'sugarPp')}
        </>
      ),
    });
  }

  if (isSelected('randomSugar')) {
    testBlocks.push({
      key: 'randomSugar',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Glucose Random (RBS)</div>
              <div className="test-method-line">Specimen: Fluoride Plasma &nbsp;|&nbsp; Method: GOD-POD Enzymatic</div>
            </td>
          </tr>
          {renderRow('Blood Sugar Random', data.sugarRandom, 'mg/dL', '<140', 'sugarRandom')}
        </>
      ),
    });
  }

  if (isSelected('lipidProfile')) {
    testBlocks.push({
      key: 'lipidProfile',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 8,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Lipid Profile</div>
              <div className="test-method-line">Specimen: Fasting Serum &nbsp;|&nbsp; Method: Enzymatic / Photometric</div>
            </td>
          </tr>
          {renderRow('Cholesterol', data.cholesterol, 'mg/dl', '<200', 'cholesterol')}
          {renderRow('Triglyceride', data.triglyceride, 'mg/dl', '<150', 'triglyceride')}
          {renderRow('HDL-Cholesterol', data.hdl, 'mg/dL', '40-60', 'hdl')}
          {renderRow('LDL Cholesterol', data.ldl, 'mg/dl', '0-100', 'ldl')}
          {renderRow('VLDL Cholesterol', data.vldl, 'mg/dl', '5 - 40', 'vldl')}
          <tr><td colSpan="4"><div className="report-note">Desirable Total Cholesterol: &lt; 200 mg/dL &nbsp;|&nbsp; Borderline High: 200–239 mg/dL &nbsp;|&nbsp; High: &ge; 240 mg/dL</div></td></tr>
        </>
      ),
    });
  }

  if (isSelected('liverPanel')) {
    testBlocks.push({
      key: 'liverPanel',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 10,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Liver Function Test (LFT)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: Photometric / Kinetic Enzymatic</div>
            </td>
          </tr>
          {renderRow('Total Bilirubin', data.totalBilirubin, 'mg/dl', '0.0-1.2', 'totalBilirubin')}
          {renderRow('Direct Bilirubin', data.directBilirubin, 'mg/dl', '0.0-0.3', 'directBilirubin')}
          {renderRow('Indirect Bilirubin', data.indirectBilirubin, 'mg/dL', '0.2-0.7', 'indirectBilirubin')}
          {renderRow('SGOT (AST)', data.sgot, 'IU/L', '0-40', 'sgot')}
          {renderRow('SGPT (ALT)', data.sgpt, 'IU/L', '0-41', 'sgpt')}
          {renderRow('Alk. Phosphatase', data.alkPhosphatase, 'IU/L', '40-129', 'alkPhosphatase')}
          {renderRow('Total Protein', data.tProtein, 'gm/dl', '6.4-8.3', 'tProtein')}
          {renderRow('Sr. Albumin', data.albumin, 'gm/dL', '3.5-5.2', 'albumin')}
        </>
      ),
    });
  }

  if (isSelected('thyroid')) {
    testBlocks.push({
      key: 'thyroid',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 5,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Thyroid Profile-I [T3, T4, TSH]</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA / ELISA</div>
            </td>
          </tr>
          {renderRow('T3 (Triiodothyronine)', data.t3, 'ng/dl', '80-200', 't3')}
          {renderRow('T4 (Thyroxine)', data.t4, 'ug/dl', '5.1-14.1', 't4')}
          {renderRow('TSH', data.tsh, 'uIU/mL', '0.13-6.33', 'tsh')}
        </>
      ),
    });
  }

  if (isSelected('tshOnly')) {
    testBlocks.push({
      key: 'tshOnly',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Thyroid Stimulating Hormone (TSH)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA / Ultra-Sensitive Assay</div>
            </td>
          </tr>
          {renderRow('TSH', data.tsh, 'uIU/mL', '0.13-6.33', 'tsh')}
        </>
      ),
    });
  }

  if (isNewSelected('freeThyroid')) {
    testBlocks.push({
      key: 'freeThyroid',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 5,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Free Thyroid Profile [Free T3, FT4, TSH]</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('Free T3 (FT3)', data.freeT3, 'pg/mL', '2.0-4.4', 'freeT3')}
          {renderRow('Free T4 (FT4)', data.freeT4, 'ng/dL', '0.93-1.7', 'freeT4')}
          {renderRow('TSH', data.freeTsh, 'uIU/mL', '0.4-4.5', 'freeTsh')}
        </>
      ),
    });
  }

  if (isSelected('ironPanel')) {
    testBlocks.push({
      key: 'ironPanel',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 6,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Iron Panel Basic</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: Colorimetric / Ferrozine</div>
            </td>
          </tr>
          {renderRow('Iron', data.iron, 'ug/dl', ranges.iron.ref, 'iron')}
          {renderRow('UIBC', data.uibc, 'ug/dL', '63 - 433', 'uibc')}
          {renderRow('TIBC', data.tibc, 'ug/dL', '250 - 400', 'tibc')}
          {renderRow('Transferrin Saturation', data.transferrinSat, '%', '15-55', 'transferrinSat')}
        </>
      ),
    });
  }

  if (isSelected('kidneyPanel')) {
    testBlocks.push({
      key: 'kidneyPanel',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 8,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Kidney Function Test (KFT / Panel-2)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: Enzymatic / ISE Electrolytes</div>
            </td>
          </tr>
          {renderRow('Blood Urea', data.bloodUrea, 'mg/dL', '21-40.0', 'bloodUrea')}
          {renderRow('Serum Creatinine', data.creatinine, 'mg/dL', ranges.creatinine.ref, 'creatinine')}
          {renderRow('Uric Acid', data.uricAcid, 'mg/dl', ranges.uricAcid.ref, 'uricAcid')}
          {renderRow('Sodium', data.sodium, 'mmol/L', '136-145', 'sodium')}
          {renderRow('Potassium', data.potassium, 'mmol/L', '3.7-5.5', 'potassium')}
          {renderRow('Calcium', data.calcium, 'mg/dL', '8.6-10.0', 'calcium')}
        </>
      ),
    });
  }

  if (isNewSelected('vitaminD')) {
    testBlocks.push({
      key: 'vitaminD',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 4,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Vitamin D (25-Hydroxy)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('25-OH Vitamin D', data.vitaminD, 'ng/mL', '30-100', 'vitaminD')}
          <tr><td colSpan="4"><div className="report-note">Interpretation: Deficient &lt; 20 ng/mL &nbsp;|&nbsp; Insufficient: 20–30 ng/mL &nbsp;|&nbsp; Sufficient: 30–100 ng/mL</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('vitaminB12')) {
    testBlocks.push({
      key: 'vitaminB12',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Vitamin B12</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('Vitamin B12 (Cyanocobalamin)', data.vitaminB12, 'pg/mL', '200-900', 'vitaminB12')}
        </>
      ),
    });
  }

  if (isNewSelected('troponinT')) {
    testBlocks.push({
      key: 'troponinT',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Cardiac Marker — Troponin T</div>
              <div className="test-method-line">Specimen: Serum / EDTA Plasma &nbsp;|&nbsp; Method: Electrochemiluminescence / Rapid Assay</div>
            </td>
          </tr>
          {renderRow('Troponin T (cTnT)', data.troponinT, 'ng/mL', '< 0.014', 'troponinT')}
        </>
      ),
    });
  }

  if (isNewSelected('troponinI')) {
    testBlocks.push({
      key: 'troponinI',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Cardiac Marker — Troponin I</div>
              <div className="test-method-line">Specimen: Serum / EDTA Plasma &nbsp;|&nbsp; Method: FIA / Immunoassay</div>
            </td>
          </tr>
          {renderRow('Troponin I (cTnI)', data.troponinI, 'ng/mL', '< 0.04', 'troponinI')}
        </>
      ),
    });
  }

  if (isNewSelected('lh')) {
    testBlocks.push({
      key: 'lh',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 4,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Luteinizing Hormone (LH)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('LH', data.lh, 'IU/L', ranges.lh.ref, 'lh')}
          <tr><td colSpan="4"><div className="report-note">Male: 1.5–9.3 &nbsp;|&nbsp; Female — Follicular: 2.4–12.6 | Mid-Cycle Peak: 14.0–95.6 | Luteal: 1.0–11.4 | Postmenopausal: 7.7–58.5 IU/L</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('fsh')) {
    testBlocks.push({
      key: 'fsh',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 4,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Follicle Stimulating Hormone (FSH)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('FSH', data.fsh, 'IU/L', ranges.fsh.ref, 'fsh')}
          <tr><td colSpan="4"><div className="report-note">Male: 1.4–18.1 &nbsp;|&nbsp; Female — Follicular: 3.5–12.5 | Mid-Cycle Peak: 4.7–21.5 | Luteal: 1.7–7.7 | Postmenopausal: 25.8–134.8 IU/L</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('prolactin')) {
    testBlocks.push({
      key: 'prolactin',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Serum Prolactin</div>
              <div className="test-method-line">Specimen: Morning Fasting Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('Prolactin', data.prolactin, 'ng/mL', ranges.prolactin.ref, 'prolactin')}
        </>
      ),
    });
  }

  if (isNewSelected('psa')) {
    testBlocks.push({
      key: 'psa',
      department: 'DEPARTMENT OF IMMUNO BIOCHEMISTRY',
      units: 3,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Prostate Specific Antigen (PSA)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: CLIA</div>
            </td>
          </tr>
          {renderRow('PSA (Total)', data.psa, 'ng/mL', '< 4.0', 'psa')}
        </>
      ),
    });
  }

  if (isNewSelected('urineRm')) {
    testBlocks.push({
      key: 'urineRm',
      department: 'DEPARTMENT OF CLINICAL PATHOLOGY',
      units: 24,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Urine Routine &amp; Microscopic Examination (Urine R/M)</div>
              <div className="test-method-line">Specimen: Random / Mid-stream Urine &nbsp;|&nbsp; Method: Automated Strip &amp; Manual Microscopy</div>
            </td>
          </tr>

          <tr><td colSpan="4"><div className="test-group-subtitle">PHYSICAL EXAMINATION</div></td></tr>
          {renderRow('Colour', data.urineColour, '-', 'Pale Yellow - Amber')}
          {renderRow('Appearance', data.urineAppearance, '-', 'Clear')}
          {renderRow('Specific Gravity', data.urineSpGravity, '-', '1.003-1.030')}
          {renderRow('pH', data.urinePh, '-', '4.5-8.0')}

          <tr><td colSpan="4"><div className="test-group-subtitle">CHEMICAL EXAMINATION</div></td></tr>
          {renderRow('Protein (Albumin)', data.urineProtein, '-', 'Negative')}
          {renderRow('Glucose (Sugar)', data.urineGlucose, '-', 'Negative')}
          {renderRow('Ketone Bodies', data.urineKetone, '-', 'Negative')}
          {renderRow('Blood / Haemoglobin', data.urineBlood, '-', 'Negative')}
          {renderRow('Bilirubin', data.urineBilirubin, '-', 'Negative')}
          {renderRow('Urobilinogen', data.urineUrobilinogen, 'mg/dL', '0.2-1.0 (Normal)')}
          {renderRow('Nitrite', data.urineNitrite, '-', 'Negative')}
          {renderRow('Leukocyte Esterase', data.urineLeukocyte, '-', 'Negative')}

          <tr><td colSpan="4"><div className="test-group-subtitle">MICROSCOPIC EXAMINATION</div></td></tr>
          {renderRow('Pus Cells', data.urinePusCells, '/HPF', '0-5')}
          {renderRow('Red Blood Cells (RBC)', data.urineRbc, '/HPF', '0-2')}
          {renderRow('Epithelial Cells', data.urineEpithelial, '/HPF', '0-5')}
          {renderRow('Casts', data.urineCasts, '/LPF', 'None Seen')}
          {renderRow('Crystals', data.urineCrystals, '-', 'None Seen')}
          {renderRow('Bacteria / Yeast', data.urineBacteria, '-', 'None Seen')}
        </>
      ),
    });
  }

  if (isNewSelected('urineCulture')) {
    testBlocks.push({
      key: 'urineCulture',
      department: 'DEPARTMENT OF MICROBIOLOGY',
      units: 9,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Urine Culture &amp; Sensitivity (Urine C/S)</div>
              <div className="test-method-line">Method: Semi-Quantitative Loop Inoculation on CLED / Blood Agar (37°C)</div>
            </td>
          </tr>
          {renderRow('Specimen', data.urineCultureSpecimen, '-', 'Mid-stream Urine')}
          {renderRow('Culture Result / Growth', data.urineCultureGrowth, '-', 'No Growth after 48 hrs')}
          {data.urineCultureOrganism && renderRow('Organism Isolated', data.urineCultureOrganism, '-', '-')}
          {data.urineCultureColonyCount && renderRow('Colony Count', data.urineCultureColonyCount, 'CFU/mL', '-')}
          {data.urineCultureSensitive && renderRow('Sensitive Antibiotics', data.urineCultureSensitive, '-', 'Susceptible')}
          {data.urineCultureIntermediate && renderRow('Intermediate Antibiotics', data.urineCultureIntermediate, '-', 'Intermediate')}
          {data.urineCultureResistant && renderRow('Resistant Antibiotics', data.urineCultureResistant, '-', 'Resistant')}
        </>
      ),
    });
  }

  if (isNewSelected('mpCard')) {
    testBlocks.push({
      key: 'mpCard',
      department: 'DEPARTMENT OF SEROLOGY & IMMUNOLOGY',
      units: 4,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Malaria Parasite (MP) Rapid Card Test</div>
              <div className="test-method-line">Specimen: EDTA Whole Blood &nbsp;|&nbsp; Method: Immunochromatographic Assay (ICT)</div>
            </td>
          </tr>
          {renderRow('Plasmodium falciparum (Pf)', data.mpPf, '-', 'Negative')}
          {renderRow('Plasmodium vivax (Pv)', data.mpPv, '-', 'Negative')}
        </>
      ),
    });
  }

  if (isNewSelected('typhoid')) {
    testBlocks.push({
      key: 'typhoid',
      department: 'DEPARTMENT OF SEROLOGY & IMMUNOLOGY',
      units: 8,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Typhoid Test (Widal / Typhidot)</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: Slide / Tube Agglutination</div>
            </td>
          </tr>
          {renderRow('Salmonella typhi "O"', data.widalO, 'Titre', '< 1:80')}
          {renderRow('Salmonella typhi "H"', data.widalH, 'Titre', '< 1:80')}
          {renderRow('Salmonella paratyphi "AH"', data.widalAh, 'Titre', '< 1:80')}
          {renderRow('Salmonella paratyphi "BH"', data.widalBh, 'Titre', '< 1:80')}
          {data.typhidotIgm && data.typhidotIgm !== 'Not Done' && renderRow('Typhidot IgM', data.typhidotIgm, '-', 'Negative')}
          {data.typhidotIgg && data.typhidotIgg !== 'Not Done' && renderRow('Typhidot IgG', data.typhidotIgg, '-', 'Negative')}
          <tr><td colSpan="4"><div className="report-note">Note: Titre &ge; 1:160 is considered clinically significant. Correlate clinically.</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('dengue')) {
    testBlocks.push({
      key: 'dengue',
      department: 'DEPARTMENT OF SEROLOGY & IMMUNOLOGY',
      units: 5,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Dengue Serology Panel</div>
              <div className="test-method-line">Specimen: Serum &nbsp;|&nbsp; Method: Rapid Immunochromatography / ELISA</div>
            </td>
          </tr>
          {renderRow('Dengue NS1 Antigen', data.dengueNs1, '-', 'Negative')}
          {renderRow('Dengue IgM Antibody', data.dengueIgm, '-', 'Negative')}
          {renderRow('Dengue IgG Antibody', data.dengueIgg, '-', 'Negative')}
        </>
      ),
    });
  }

  if (isNewSelected('viralMarker')) {
    testBlocks.push({
      key: 'viralMarker',
      department: 'DEPARTMENT OF SEROLOGY & IMMUNOLOGY',
      units: 6,
      content: (
        <>
          <tr>
            <td colSpan="4">
              <div className="test-group-title">Viral Marker Screening (HIV, HCV, HBsAg)</div>
              <div className="test-method-line">Specimen: Serum / Plasma &nbsp;|&nbsp; Method: Rapid Screening / ELISA</div>
            </td>
          </tr>
          {renderRow('HIV I & II (Antibodies / Ag)', data.hiv, '-', 'Non-Reactive')}
          {renderRow('Anti-HCV (Hepatitis C)', data.hcv, '-', 'Non-Reactive')}
          {renderRow('HBsAg (Hepatitis B Surface Ag)', data.hbsag, '-', 'Non-Reactive')}
          <tr><td colSpan="4"><div className="report-note">Note: Screening test only. Reactive results must be confirmed by standard confirmatory methods.</div></td></tr>
        </>
      ),
    });
  }

  // Smart Department-Wise Paging (fewer pages, no split tests, no blank overflow)
  const maxUnitsPerPage = Math.max(
    12,
    Math.round(21 - (margins.topCm - 2.6) * 1.3 - (margins.bottomCm - 3.6) * 1.3)
  );

  const testPages = [];
  if (!compactMode) {
    for (const block of testBlocks) {
      testPages.push({
        key: block.key,
        department: block.department,
        blocks: [block],
      });
    }
  } else {
    let currentPage = null;
    for (const block of testBlocks) {
      if (
        !currentPage ||
        currentPage.department !== block.department ||
        currentPage.units + block.units > maxUnitsPerPage
      ) {
        currentPage = {
          key: block.key,
          department: block.department,
          units: block.units,
          blocks: [block],
        };
        testPages.push(currentPage);
      } else {
        currentPage.key += `+${block.key}`;
        currentPage.units += block.units;
        currentPage.blocks.push(block);
      }
    }
  }

  return (
    <div className="preview-container">
      <div className="no-print preview-toolbar">
        <div className="preview-toolbar-left">
          {isPublicView ? (
            <div className="verified-banner">
              <span>&#10003; Verified Digital Report ({reportId})</span>
            </div>
          ) : (
            <>
              {onBackHome && (
                <button type="button" className="btn btn-secondary" onClick={onBackHome}>
                  &larr; Dashboard
                </button>
              )}
              <button type="button" className="btn btn-secondary" onClick={onBack}>
                Edit Report
              </button>
            </>
          )}
        </div>
        <div className="preview-toolbar-right">
          {!isPublicView && (
            <>
              <a
                href={whatsappReportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Send on WhatsApp
              </a>
              <button type="button" className="btn btn-secondary" onClick={handleCopyReportLink}>
                {copied ? 'Link Copied!' : 'Copy Report Link'}
              </button>
            </>
          )}
          {isPublicView && onStaffLogin && (
            <button type="button" className="btn btn-secondary" onClick={onStaffLogin}>
              Open Home Page
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={handlePrint}>
            Print / Save as PDF ({testPages.length} {testPages.length === 1 ? 'Page' : 'Pages'})
          </button>
        </div>
      </div>

      {!isPublicView && (
        <div className="no-print letterhead-controls-bar">
          <div className="margin-inputs-row">
            <span><strong>Letterhead Spacing (cm):</strong></span>
            <label className="margin-control-item">
              Top:
              <input
                type="number"
                step="0.1"
                min="0"
                max="8"
                value={margins.topCm}
                onChange={(e) => updateMargin('topCm', e.target.value)}
              />
            </label>
            <label className="margin-control-item">
              Bottom:
              <input
                type="number"
                step="0.1"
                min="0"
                max="8"
                value={margins.bottomCm}
                onChange={(e) => updateMargin('bottomCm', e.target.value)}
              />
            </label>
          </div>
          <div className="layout-mode-group">
            <button
              type="button"
              className={`layout-mode-btn ${!withHeader ? 'active' : ''}`}
              onClick={() => setWithHeader(false)}
            >
              Without Header
            </button>
            <button
              type="button"
              className={`layout-mode-btn ${withHeader ? 'active' : ''}`}
              onClick={() => setWithHeader(true)}
            >
              With Header
            </button>
            <button
              type="button"
              className={`layout-mode-btn ${compactMode ? 'active' : ''}`}
              onClick={() => setCompactMode(true)}
            >
              Smart Compact ({testPages.length}p)
            </button>
            <button
              type="button"
              className={`layout-mode-btn ${!compactMode ? 'active' : ''}`}
              onClick={() => setCompactMode(false)}
            >
              1 Test / Page
            </button>
            <button
              type="button"
              className={`layout-mode-btn ${showSignature ? 'active' : ''}`}
              onClick={() => setShowSignature((prev) => !prev)}
            >
              {showSignature ? 'Sign: ON' : 'Sign: OFF'}
            </button>
          </div>
        </div>
      )}

      <div className="report-sheets-stack">
        {testPages.map((pageSection, index) => {
          const isLastPage = index === testPages.length - 1;

          return (
            <div
              key={pageSection.key}
              className={`report-page ${withHeader ? 'with-letterhead' : ''} ${!isLastPage ? 'report-page-break' : ''}`}
            >
              {withHeader && (
                <div className="report-watermark" aria-hidden="true">
                  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="120" cy="120" r="106" stroke="#64748b" strokeWidth="4" strokeOpacity="0.45" />
                    <circle cx="120" cy="120" r="92" stroke="#64748b" strokeWidth="1.5" strokeDasharray="6 6" strokeOpacity="0.4" />
                    {/* Microscope Watermark Silhouette */}
                    <g fill="#475569" stroke="#475569" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="106" y="42" width="22" height="58" rx="4" transform="rotate(24 117 71)" />
                      <rect x="122" y="34" width="16" height="10" rx="2" transform="rotate(24 130 39)" />
                      <rect x="92" y="96" width="14" height="14" rx="2" transform="rotate(24 99 103)" />
                      <path d="M126 78 C164 90, 170 144, 134 166" fill="none" strokeWidth="11" />
                      <rect x="74" y="136" width="54" height="7" rx="3" />
                      <path d="M88 152 Q104 164 120 152" fill="none" strokeWidth="4" />
                      <rect x="64" y="172" width="112" height="14" rx="6" />
                      <rect x="76" y="164" width="88" height="9" rx="4" />
                    </g>
                  </svg>
                </div>
              )}

              <table className="report-main-table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead style={{ display: 'table-header-group' }}>
                  <tr>
                    <th colSpan="4" style={{ padding: 0, fontWeight: 'normal' }}>
                      {withHeader ? (
                        <div className="swastik-header-band">
                          <div className="swastik-header-inner">
                            <div className="swastik-header-left">
                              <svg className="swastik-seal-svg" viewBox="0 0 100 100" aria-label="Swastik Pathology Seal">
                                <defs>
                                  <path id={`topArc-${index}`} d="M 17,50 A 33,33 0 1,1 83,50" />
                                  <path id={`botArc-${index}`} d="M 15,52 A 35,35 0 0,0 85,52" />
                                </defs>
                                <circle cx="50" cy="50" r="47" fill="#8b1821" />
                                <circle cx="50" cy="50" r="44" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.85" />
                                <circle cx="50" cy="50" r="27" fill="none" stroke="#ffffff" strokeWidth="1.8" />
                                <circle cx="15" cy="50" r="1.4" fill="#ffffff" />
                                <circle cx="85" cy="50" r="1.4" fill="#ffffff" />
                                <text fill="#ffffff" fontSize="8.3" fontWeight="bold" letterSpacing="0.5">
                                  <textPath href={`#topArc-${index}`} startOffset="50%" textAnchor="middle">
                                    Swastik Pathology
                                  </textPath>
                                </text>
                                <text fill="#ffffff" fontSize="8.6" fontWeight="bold" letterSpacing="0.9">
                                  <textPath href={`#botArc-${index}`} startOffset="50%" textAnchor="middle">
                                    Lucknow
                                  </textPath>
                                </text>
                                {/* Inner interlocking emblem + bold S matching physical seal */}
                                <circle cx="50" cy="50" r="22" fill="#ffffff" />
                                <path
                                  d="M50 30 A20 20 0 0 1 68 43 L59 43 A11 11 0 0 0 39 45 C39 51, 61 50, 61 58 A11 11 0 0 1 40 57 L32 57 A20 20 0 0 0 50 70 A20 20 0 0 0 70 50 A20 20 0 0 0 50 30 Z"
                                  fill="#8b1821"
                                  opacity="0.14"
                                />
                                <path
                                  d="M36 42 C36 33, 64 33, 64 41 L57 41 C57 38, 43 38, 43 42 C43 47, 64 46, 64 56 C64 66, 36 66, 36 57 L43 57 C43 61, 57 61, 57 56 C57 51, 36 52, 36 42 Z"
                                  fill="#8b1821"
                                />
                                <path
                                  d="M33 49 A17 17 0 0 1 58 34 M67 51 A17 17 0 0 1 42 66"
                                  fill="none"
                                  stroke="#8b1821"
                                  strokeWidth="2.8"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <div className="swastik-title-block">
                                <div className="swastik-reg-no">REG. NO.: RMEE2342460</div>
                                <div className="swastik-brand-name">Swastik Pathology</div>
                              </div>
                            </div>
                            <div className="swastik-header-right">
                              <div><strong>Add.:</strong> Jankipuram, Near Tedi Pulia,</div>
                              <div>Lucknow, Pin - 226021</div>
                              <div><strong>Mob.:</strong> 9696249510</div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div style={{ height: `${margins.topCm}cm` }} className="print-only"></div>
                      )}
                      <div className="patient-info-box">
                        <table style={{ width: '100%', fontSize: 'inherit', borderCollapse: 'collapse', borderSpacing: 0 }}>
                          <tbody>
                            <tr>
                              <td style={{ padding: '4px 0', width: '50%', textAlign: 'left' }}><strong>Patient Name:</strong> {data.patientName || '-'}</td>
                              <td style={{ padding: '4px 0', width: '50%', textAlign: 'left' }}><strong>Reg Date:</strong> {formatDateDMY(data.regDate)}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Age/Gender:</strong> {data.ageGender || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Sample Coll. Date:</strong> {formatDateDMY(data.sampleCollDate)}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Referred By:</strong> {data.referedBy || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Sample Rec. Date:</strong> {formatDateDMY(data.sampleRecDate)}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Barcode No:</strong> {data.barcodeNo || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Report Date:</strong> {formatDateDMY(data.reportDate)}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Lab No:</strong> {data.labNo || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Report ID:</strong> {reportId}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </th>
                  </tr>
                  <tr className="results-header">
                    <th className="col-test" style={{ textAlign: 'left', borderTop: '1.25px solid black', borderBottom: '1.25px solid black', padding: '7px 0' }}>Test Name</th>
                    <th className="col-result" style={{ textAlign: 'left', borderTop: '1.25px solid black', borderBottom: '1.25px solid black', padding: '7px 0' }}>Result</th>
                    <th className="col-unit" style={{ textAlign: 'left', borderTop: '1.25px solid black', borderBottom: '1.25px solid black', padding: '7px 0' }}>Unit</th>
                    <th className="col-ref" style={{ textAlign: 'left', borderTop: '1.25px solid black', borderBottom: '1.25px solid black', padding: '7px 0' }}>Bio. Ref. Range</th>
                  </tr>
                </thead>

                <tbody style={{ display: 'table-row-group' }}>
                  <tr>
                    <td colSpan="4">
                      <div className="department-title">{pageSection.department}</div>
                    </td>
                  </tr>

                  {pageSection.blocks.map((block, bIdx) => (
                    <Fragment key={block.key}>
                      {bIdx > 0 && (
                        <tr>
                          <td colSpan="4" style={{ height: '10px' }}></td>
                        </tr>
                      )}
                      {block.content}
                    </Fragment>
                  ))}

                  {isLastPage && (
                    <tr className="report-end-row">
                      <td colSpan="4" style={{ paddingTop: '6px' }}>
                        <div className="report-end-section">
                          <div className="report-end-marker">*** END OF REPORT ***</div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {showSignature && (
                <div className="doctor-sign-footer">
                  <div className="doctor-sign-box">
                    <svg
                      className="doctor-sign-svg"
                      viewBox="0 0 210 72"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-label="Doctor S Signature"
                    >
                      <path
                        d="M72 19 C92 7, 108 16, 86 29 C65 41, 34 33, 28 24 C23 16, 46 8, 72 16 C92 22, 74 44, 46 53 C28 59, 21 53, 35 46 C50 38, 78 43, 92 41 C100 40, 104 34, 108 38 C111 41, 117 34, 122 39 C126 42, 133 36, 138 39 C143 42, 152 37, 160 36"
                        stroke="#143b78"
                        strokeWidth="2.35"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M75 18 C89 15, 76 34, 52 47"
                        stroke="#143b78"
                        strokeWidth="2.9"
                        strokeLinecap="round"
                        opacity="0.85"
                      />
                      <path
                        d="M36 60 C68 57, 108 54, 144 53"
                        stroke="#143b78"
                        strokeWidth="1.45"
                        strokeLinecap="round"
                        opacity="0.9"
                      />
                      <circle cx="171" cy="38" r="1.9" fill="#143b78" />
                    </svg>
                  </div>
                </div>
              )}

              {withHeader ? (
                <div className="swastik-footer-band" style={{ flexShrink: 0 }}>
                  <div className="swastik-footer-inner">
                    <div className="swastik-footer-left">
                      - Not For Medico Legal Purpose -
                    </div>
                    <div className="swastik-footer-right">
                      <div className="swastik-facilities-ribbon">Facilities</div>
                      <div className="swastik-facilities-list">
                        <div>Pathology (Computerized), Hormonal Assay</div>
                        <div>Allergy Testing Histopathology, E.c.g.</div>
                        <div>Round &apos;o&apos; Clock Service Available</div>
                        <div>Bedside Sample Collection Facility Available</div>
                        <div>24 Hour Service</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="print-only print-bottom-spacer"
                  style={{ height: `${margins.bottomCm}cm`, flexShrink: 0 }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ReportPreview;
