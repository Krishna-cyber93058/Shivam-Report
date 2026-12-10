import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  buildReportQrUrl,
  encodeReportParam,
  encodeReportSync,
  ensureReportId,
} from '../utils/reportSharing';
import './ReportPreview.css';

function ReportPreview({ data, onBack, onBackHome, isPublicView = false, onStaffLogin }) {
  const reportId = useMemo(() => ensureReportId(data), [data]);

  const initialQrUrl = useMemo(() => {
    const syncParam = encodeReportSync({ ...data, reportId });
    return buildReportQrUrl(syncParam, reportId);
  }, [data, reportId]);

  const [compressedQr, setCompressedQr] = useState(null);
  const [copied, setCopied] = useState(false);

  const qrUrl = compressedQr?.key === initialQrUrl ? compressedQr.url : initialQrUrl;

  useEffect(() => {
    let active = true;

    encodeReportParam({ ...data, reportId }).then((compressedParam) => {
      if (active && compressedParam) {
        setCompressedQr({
          key: initialQrUrl,
          url: buildReportQrUrl(compressedParam, reportId),
        });
      }
    });

    return () => {
      active = false;
    };
  }, [data, reportId, initialQrUrl]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyQrLink = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert(qrUrl);
    }
  };

  const isOutOfRange = (result, refRange) => {
    if (!result || !refRange) return false;

    const strVal = String(result).trim().toLowerCase();
    const strRef = String(refRange).trim().toLowerCase();
    if (strRef === 'negative' && strVal === 'positive') return true;
    if (strRef === 'non-reactive' && strVal === 'reactive') return true;

    const numResult = parseFloat(result);
    if (isNaN(numResult)) return false;

    const rangeStr = strRef.replace(/ /g, '');

    const dashMatch = rangeStr.match(/([\d.]+)-([\d.]+)/);
    if (dashMatch) {
      const min = parseFloat(dashMatch[1]);
      const max = parseFloat(dashMatch[2]);
      return numResult < min || numResult > max;
    }

    const ltMatch = rangeStr.match(/<([\d.]+)/);
    if (ltMatch) {
      const max = parseFloat(ltMatch[1]);
      return numResult >= max;
    }

    const gtMatch = rangeStr.match(/>([\d.]+)/);
    if (gtMatch) {
      const min = parseFloat(gtMatch[1]);
      return numResult <= min;
    }

    return false;
  };

  const renderRow = (testName, value, unit, refRange) => {
    const outOfRange = isOutOfRange(value, refRange);
    return (
      <tr className="report-row">
        <td className="col-test" style={{ padding: '4px 0' }}>{testName}</td>
        <td className="col-result" style={{ padding: '4px 0', fontWeight: outOfRange ? 'bold' : 'normal', color: 'inherit' }}>
          {value || '-'}
        </td>
        <td className="col-unit" style={{ padding: '4px 0' }}>{unit}</td>
        <td className="col-ref" style={{ padding: '4px 0' }}>{refRange}</td>
      </tr>
    );
  };

  const isSelected = (key) => (!data.selectedTests ? true : Boolean(data.selectedTests[key]));
  const isNewSelected = (key) => Boolean(data.selectedTests && data.selectedTests[key]);

  // Build one page section per checked test so each test starts on a new page with the full header & patient details box
  const testPages = [];

  if (isSelected('haematology')) {
    testPages.push({
      key: 'haematology',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF HAEMATOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title">Complete Blood Count (CBC)</div></td></tr>
          {renderRow('Haemoglobin', data.haemoglobin, 'gm/dl', '13.0-17.0')}
          {renderRow('TLC (Total Leucocyte Count)', data.tlc, '/cumm', '4000-10000')}

          <tr><td colSpan="4"><div className="test-group-subtitle mt-2" style={{ fontWeight: 'bold' }}>DIFFERENTIAL LEUCOCYTE COUNT</div></td></tr>
          {renderRow('Polymorphs', data.polymorphs, '%', '40-80')}
          {renderRow('Lymphocytes', data.lymphocytes, '%', '20-40')}
          {renderRow('Eosinophils', data.eosinophils, '%', '1-6')}
          {renderRow('Monocytes', data.monocytes, '%', '2-10')}
          {renderRow('Basophils', data.basophils, '%', '0-1')}

          {renderRow('RBC', data.rbc, 'millions/cmm', '4.5-5.5')}
          {renderRow('HCT', data.hct, '%', '40-50')}
          {renderRow('MCV', data.mcv, 'fl', '83-101')}
          {renderRow('MCH', data.mch, 'pg', '27-32')}
          {renderRow('MCHC', data.mchc, 'g/dl', '31.5-34.5')}
          {renderRow('Platelet Count', data.plateletCount, 'Lacs/cumm', '1.5-4.5')}
          {renderRow('MPV', data.mpv, 'fl', '7.0-12.0')}
          {renderRow('RDW- CV', data.rdwCv, '%', '11.6-14.0')}
          {renderRow('RDW- SD', data.rdwSd, 'fl', '35-56')}
          {renderRow('PCT', data.pct, '%', '0.10-0.28')}
          {renderRow('PDW', data.pdw, 'fl', '9.0-17.0')}
        </>
      ),
    });
  }

  if (isSelected('hba1c')) {
    testPages.push({
      key: 'hba1c',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">HbA1c (Glycated hemoglobin)</div></td></tr>
          {renderRow('Glycosylated Hb (HbA1c)', data.hba1c, '%', 'Non Diabetic: < 5.7')}
          {renderRow('Average Glucose', data.averageGlucose, 'mg/dl', '73-140')}
        </>
      ),
    });
  }

  if (isSelected('fastingSugar')) {
    testPages.push({
      key: 'fastingSugar',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Glucose (Fasting &amp; PP)</div></td></tr>
          {renderRow('Blood Sugar Fasting', data.fastingSugar, 'mg/dL', '70-100')}
          {renderRow('Blood Sugar (PP)', data.sugarPp, 'mg/dL', '<140')}
        </>
      ),
    });
  }

  if (isSelected('randomSugar')) {
    testPages.push({
      key: 'randomSugar',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Glucose Random</div></td></tr>
          {renderRow('Blood Sugar Random', data.sugarRandom, 'mg/dL', '<140')}
        </>
      ),
    });
  }

  if (isSelected('lipidProfile')) {
    testPages.push({
      key: 'lipidProfile',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Lipid Profile</div></td></tr>
          {renderRow('Cholesterol', data.cholesterol, 'mg/dl', '<200')}
          {renderRow('Triglyceride', data.triglyceride, 'mg/dl', '<150')}
          {renderRow('HDL-Cholesterol', data.hdl, 'mg/dL', '40-60')}
          {renderRow('LDL Cholesterol', data.ldl, 'mg/dl', '0-100')}
          {renderRow('VLDL Cholesterol', data.vldl, 'mg/dl', '5 - 40')}
        </>
      ),
    });
  }

  if (isSelected('liverPanel')) {
    testPages.push({
      key: 'liverPanel',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Liver Panel (LFT)</div></td></tr>
          {renderRow('Total Bilirubin', data.totalBilirubin, 'mg/dl', '0.0-1.2')}
          {renderRow('Direct Bilirubin', data.directBilirubin, 'mg/dl', '0.0-0.3')}
          {renderRow('Indirect Bilirubin', data.indirectBilirubin, 'mg/dL', '0.2-0.7')}
          {renderRow('SGOT (AST)', data.sgot, 'IU/L', '0 -40')}
          {renderRow('SGPT (ALT)', data.sgpt, 'IU/L', '0-41')}
          {renderRow('Alk.Phosphatase', data.alkPhosphatase, 'IU/L', '40-129')}
          {renderRow('T.Protein', data.tProtein, 'gm/dl', '6.4-8.3')}
          {renderRow('Sr. Albumin', data.albumin, 'gm/dL', '3.5-5.2')}
        </>
      ),
    });
  }

  if (isSelected('thyroid')) {
    testPages.push({
      key: 'thyroid',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Thyroid Profile-I [T3,T4,TSH]</div></td></tr>
          {renderRow('T3 (Triiodothyronine)', data.t3, 'ng/dl', '80-200')}
          {renderRow('T4 (Thyroxine)', data.t4, 'ug/dl', '5.1-14.1')}
          {renderRow('TSH', data.tsh, 'uIU/mL', '0.13-6.33')}
        </>
      ),
    });
  }

  if (isSelected('tshOnly')) {
    testPages.push({
      key: 'tshOnly',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Thyroid Stimulating Hormone (TSH)</div></td></tr>
          {renderRow('TSH', data.tsh, 'uIU/mL', '0.13-6.33')}
        </>
      ),
    });
  }

  if (isNewSelected('freeThyroid')) {
    testPages.push({
      key: 'freeThyroid',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Free Thyroid Profile [Free T3, FT4, TSH]</div></td></tr>
          {renderRow('Free T3 (FT3)', data.freeT3, 'pg/mL', '2.0-4.4')}
          {renderRow('Free T4 (FT4)', data.freeT4, 'ng/dL', '0.93-1.7')}
          {renderRow('TSH', data.freeTsh, 'uIU/mL', '0.4-4.5')}
        </>
      ),
    });
  }

  if (isSelected('ironPanel')) {
    testPages.push({
      key: 'ironPanel',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Iron Panel Basic</div></td></tr>
          {renderRow('Iron', data.iron, 'ug/dl', '59–158')}
          {renderRow('UIBC', data.uibc, 'ug/dL', '63 - 433')}
          {renderRow('TIBC', data.tibc, 'ug/dL', '250 - 400')}
          {renderRow('Transferrin Saturation', data.transferrinSat, '%', '15-55')}
        </>
      ),
    });
  }

  if (isSelected('kidneyPanel')) {
    testPages.push({
      key: 'kidneyPanel',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Kidney Panel-2</div></td></tr>
          {renderRow('Blood Urea', data.bloodUrea, 'mg/dL', '21-40.0')}
          {renderRow('Serum Creatinine', data.creatinine, 'mg/dL', '0.7-1.2')}
          {renderRow('Uric Acid', data.uricAcid, 'mg/dl', '3.4 - 7.0')}
          {renderRow('Sodium', data.sodium, 'mmol/L', '136-145')}
          {renderRow('Potassium', data.potassium, 'mmol/L', '3.7-5.5')}
          {renderRow('Calcium', data.calcium, 'mg/dL', '8.6-10.0')}
        </>
      ),
    });
  }

  if (isNewSelected('vitaminD')) {
    testPages.push({
      key: 'vitaminD',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Vitamin D (25-Hydroxy)</div></td></tr>
          {renderRow('25-OH Vitamin D', data.vitaminD, 'ng/mL', '30-100')}
          <tr><td colSpan="4"><div className="report-note">Interpretation: Deficient &lt; 20 ng/mL | Insufficient 20–30 ng/mL | Sufficient 30–100 ng/mL</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('vitaminB12')) {
    testPages.push({
      key: 'vitaminB12',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Vitamin B12</div></td></tr>
          {renderRow('Vitamin B12 (Cyanocobalamin)', data.vitaminB12, 'pg/mL', '200-900')}
        </>
      ),
    });
  }

  if (isNewSelected('troponinT')) {
    testPages.push({
      key: 'troponinT',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Cardiac Marker — Troponin T</div></td></tr>
          {renderRow('Troponin T (cTnT)', data.troponinT, 'ng/mL', '< 0.014')}
        </>
      ),
    });
  }

  if (isNewSelected('troponinI')) {
    testPages.push({
      key: 'troponinI',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Cardiac Marker — Troponin I</div></td></tr>
          {renderRow('Troponin I (cTnI)', data.troponinI, 'ng/mL', '< 0.04')}
        </>
      ),
    });
  }

  if (isNewSelected('lh')) {
    testPages.push({
      key: 'lh',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Luteinizing Hormone (LH)</div></td></tr>
          {renderRow('LH', data.lh, 'IU/L', 'M: 1.5-9.3 | F(Follicular): 2.4-12.6')}
          <tr><td colSpan="4"><div className="report-note">Female Ranges — Follicular: 2.4–12.6 | Mid-Cycle Peak: 14.0–95.6 | Luteal: 1.0–11.4 | Postmenopausal: 7.7–58.5 IU/L</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('fsh')) {
    testPages.push({
      key: 'fsh',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Follicle Stimulating Hormone (FSH)</div></td></tr>
          {renderRow('FSH', data.fsh, 'IU/L', 'M: 1.4-18.1 | F(Follicular): 3.5-12.5')}
          <tr><td colSpan="4"><div className="report-note">Female Ranges — Follicular: 3.5–12.5 | Mid-Cycle Peak: 4.7–21.5 | Luteal: 1.7–7.7 | Postmenopausal: 25.8–134.8 IU/L</div></td></tr>
        </>
      ),
    });
  }

  if (isNewSelected('prolactin')) {
    testPages.push({
      key: 'prolactin',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Serum Prolactin</div></td></tr>
          {renderRow('Prolactin', data.prolactin, 'ng/mL', 'M: 2.1-17.7 | F: 2.8-29.2')}
        </>
      ),
    });
  }

  if (isNewSelected('psa')) {
    testPages.push({
      key: 'psa',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF IMMUNO BIOCHEMISTRY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Prostate Specific Antigen (PSA)</div></td></tr>
          {renderRow('PSA (Total)', data.psa, 'ng/mL', '< 4.0')}
        </>
      ),
    });
  }

  if (isNewSelected('urineRm')) {
    testPages.push({
      key: 'urineRm',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF CLINICAL PATHOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title">Urine Routine &amp; Microscopic Examination (Urine R/M)</div></td></tr>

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
    testPages.push({
      key: 'urineCulture',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF MICROBIOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title">Urine Culture &amp; Sensitivity (Urine C/S)</div></td></tr>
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
    testPages.push({
      key: 'mpCard',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF SEROLOGY &amp; IMMUNOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Malaria Parasite (MP) Rapid Card Test</div></td></tr>
          {renderRow('Plasmodium falciparum (Pf)', data.mpPf, '-', 'Negative')}
          {renderRow('Plasmodium vivax (Pv)', data.mpPv, '-', 'Negative')}
        </>
      ),
    });
  }

  if (isNewSelected('typhoid')) {
    testPages.push({
      key: 'typhoid',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF SEROLOGY &amp; IMMUNOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Typhoid Test (Widal / Typhidot)</div></td></tr>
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
    testPages.push({
      key: 'dengue',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF SEROLOGY &amp; IMMUNOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Dengue Serology Panel</div></td></tr>
          {renderRow('Dengue NS1 Antigen', data.dengueNs1, '-', 'Negative')}
          {renderRow('Dengue IgM Antibody', data.dengueIgm, '-', 'Negative')}
          {renderRow('Dengue IgG Antibody', data.dengueIgg, '-', 'Negative')}
        </>
      ),
    });
  }

  if (isNewSelected('viralMarker')) {
    testPages.push({
      key: 'viralMarker',
      content: (
        <>
          <tr><td colSpan="4"><div className="department-title">DEPARTMENT OF SEROLOGY &amp; IMMUNOLOGY</div></td></tr>
          <tr><td colSpan="4"><div className="test-group-title mt-2">Viral Marker Screening (HIV, HCV, HBsAg)</div></td></tr>
          {renderRow('HIV I & II (Antibodies / Ag)', data.hiv, '-', 'Non-Reactive')}
          {renderRow('Anti-HCV (Hepatitis C)', data.hcv, '-', 'Non-Reactive')}
          {renderRow('HBsAg (Hepatitis B Surface Ag)', data.hbsag, '-', 'Non-Reactive')}
          <tr><td colSpan="4"><div className="report-note">Note: Screening test only. Reactive results must be confirmed by standard confirmatory methods.</div></td></tr>
        </>
      ),
    });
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
                  &larr; Home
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
            <button type="button" className="btn btn-secondary" onClick={handleCopyQrLink}>
              {copied ? 'QR Link Copied!' : 'Copy QR Link'}
            </button>
          )}
          {isPublicView && onStaffLogin && (
            <button type="button" className="btn btn-secondary" onClick={onStaffLogin}>
              Lab Portal Login
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={handlePrint}>
            Print / Save as PDF
          </button>
        </div>
      </div>

      <div className="report-sheets-stack">
        {testPages.map((pageSection, index) => {
          const isLastPage = index === testPages.length - 1;

          return (
            <div
              key={pageSection.key}
              className={`report-page ${!isLastPage ? 'report-page-break' : ''}`}
            >
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead style={{ display: 'table-header-group' }}>
                  <tr>
                    <th colSpan="4" style={{ padding: 0, fontWeight: 'normal' }}>
                      <div style={{ height: '1.2in' }} className="print-only"></div>
                      <div className="patient-info-box">
                        <table style={{ width: '100%', fontSize: 'inherit', borderCollapse: 'collapse', borderSpacing: 0 }}>
                          <tbody>
                            <tr>
                              <td style={{ padding: '4px 0', width: '50%', textAlign: 'left' }}><strong>Patient Name:</strong> {data.patientName || '-'}</td>
                              <td style={{ padding: '4px 0', width: '50%', textAlign: 'left' }}><strong>Reg Date:</strong> {data.regDate || '-'}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Age/Gender:</strong> {data.ageGender || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Sample Coll. Date:</strong> {data.sampleCollDate || '-'}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Referred By:</strong> {data.referedBy || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Sample Rec. Date:</strong> {data.sampleRecDate || '-'}</td>
                            </tr>
                            <tr>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Barcode No:</strong> {data.barcodeNo || '-'}</td>
                              <td style={{ padding: '4px 0', textAlign: 'left' }}><strong>Report Date:</strong> {data.reportDate || '-'}</td>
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
                    <th className="col-test" style={{ textAlign: 'left', borderTop: '1px solid black', borderBottom: '1px solid black', padding: '8px 0' }}>Test Name</th>
                    <th className="col-result" style={{ textAlign: 'left', borderTop: '1px solid black', borderBottom: '1px solid black', padding: '8px 0' }}>Result</th>
                    <th className="col-unit" style={{ textAlign: 'left', borderTop: '1px solid black', borderBottom: '1px solid black', padding: '8px 0' }}>Unit</th>
                    <th className="col-ref" style={{ textAlign: 'left', borderTop: '1px solid black', borderBottom: '1px solid black', padding: '8px 0' }}>Bio. Ref. Range</th>
                  </tr>
                </thead>

                <tbody style={{ display: 'table-row-group' }}>
                  {pageSection.content}

                  {isLastPage && (
                    <tr>
                      <td colSpan="4" style={{ paddingTop: '10px' }}>
                        <div className="report-qr-section">
                          <div className="report-end-marker">*** END OF REPORT ***</div>
                          <div className="report-qr-box">
                            <QRCodeSVG value={qrUrl} size={96} level="M" includeMargin={false} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>

                <tfoot style={{ display: 'table-footer-group' }}>
                  <tr>
                    <td colSpan="4" style={{ height: '0.5in' }}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ReportPreview;
