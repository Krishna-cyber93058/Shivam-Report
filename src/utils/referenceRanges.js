/**
 * Format YYYY-MM-DD (or MM/DD/YYYY) into DD-MM-YYYY for reports & UI display.
 */
export function formatDateDMY(dateStr) {
  if (!dateStr) return '-';
  const trimmed = String(dateStr).trim();

  // YYYY-MM-DD
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }

  // MM/DD/YYYY or M/D/YYYY
  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const mm = slashMatch[1].padStart(2, '0');
    const dd = slashMatch[2].padStart(2, '0');
    return `${dd}-${mm}-${slashMatch[3]}`;
  }

  return trimmed;
}

/**
 * Detect 'F' or 'M' from explicit gender field or ageGender string (e.g. "25/F", "28/male").
 */
export function detectGender(data = {}) {
  const raw = String(data.gender || data.ageGender || '').trim().toLowerCase();
  if (!raw) return 'M';
  if (/\bfemale\b/.test(raw) || /\/\s*f\b/.test(raw) || raw === 'f') {
    return 'F';
  }
  return 'M';
}

/**
 * Reference range evaluator returning:
 * - flag: 'L' | 'H' | null
 * - status: 'Low' | 'High' | 'Normal' | 'Abnormal' | null
 * - possibleTypo: boolean (sanity threshold check for accidental extra zeros)
 */
export function getFieldStatus(fieldKey, value, refRange, sanityMax = null) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return { flag: null, status: null, possibleTypo: false };
  }

  const strVal = String(value).trim().toLowerCase();
  const strRef = String(refRange || '').trim().toLowerCase();

  if (strRef === 'negative' && strVal === 'positive') {
    return { flag: 'H', status: 'Positive', possibleTypo: false };
  }
  if (strRef === 'non-reactive' && strVal === 'reactive') {
    return { flag: 'H', status: 'Reactive', possibleTypo: false };
  }
  if (strRef === 'negative' && strVal === 'negative') {
    return { flag: null, status: 'Normal', possibleTypo: false };
  }
  if (strRef === 'non-reactive' && strVal === 'non-reactive') {
    return { flag: null, status: 'Normal', possibleTypo: false };
  }

  const numResult = parseFloat(value);
  if (isNaN(numResult)) {
    return { flag: null, status: null, possibleTypo: false };
  }

  const possibleTypo =
    numResult < 0 || (sanityMax !== null && numResult > sanityMax);

  if (!refRange) {
    return { flag: null, status: null, possibleTypo };
  }

  const compactRef = strRef.replace(/–/g, '-').replace(/ /g, '');

  const dashMatch = compactRef.match(/([\d.]+)-([\d.]+)/);
  if (dashMatch) {
    const min = parseFloat(dashMatch[1]);
    const max = parseFloat(dashMatch[2]);
    if (numResult < min) return { flag: 'L', status: 'Low', possibleTypo };
    if (numResult > max) return { flag: 'H', status: 'High', possibleTypo };
    return { flag: null, status: 'Normal', possibleTypo };
  }

  const ltMatch = compactRef.match(/<([\d.]+)/);
  if (ltMatch) {
    const max = parseFloat(ltMatch[1]);
    if (numResult >= max) return { flag: 'H', status: 'High', possibleTypo };
    return { flag: null, status: 'Normal', possibleTypo };
  }

  const gtMatch = compactRef.match(/>([\d.]+)/);
  if (gtMatch) {
    const min = parseFloat(gtMatch[1]);
    if (numResult <= min) return { flag: 'L', status: 'Low', possibleTypo };
    return { flag: null, status: 'Normal', possibleTypo };
  }

  return { flag: null, status: null, possibleTypo };
}

/**
 * Single source of truth for gender-aware ranges and typo sanity thresholds.
 */
export function getRangesForGender(gender = 'M') {
  const isFemale = gender === 'F';
  return {
    haemoglobin: { ref: isFemale ? '12.0-15.0' : '13.0-17.0', sanityMax: 25 },
    tlc: { ref: '4000-10000', sanityMax: 150000 },
    rbc: { ref: isFemale ? '3.8-4.8' : '4.5-5.5', sanityMax: 10 },
    hct: { ref: isFemale ? '36-46' : '40-50', sanityMax: 75 },
    mcv: { ref: '83-101', sanityMax: 160 },
    mch: { ref: '27-32', sanityMax: 60 },
    mchc: { ref: '31.5-34.5', sanityMax: 50 },
    plateletCount: { ref: '1.5-4.5', sanityMax: 15 },
    mpv: { ref: '7.0-12.0', sanityMax: 30 },
    rdwCv: { ref: '11.6-14.0', sanityMax: 45 },
    rdwSd: { ref: '35-56', sanityMax: 120 },
    pct: { ref: '0.10-0.28', sanityMax: 3 },
    pdw: { ref: '9.0-17.0', sanityMax: 45 },
    polymorphs: { ref: '40-80', sanityMax: 100 },
    lymphocytes: { ref: '20-40', sanityMax: 100 },
    eosinophils: { ref: '1-6', sanityMax: 100 },
    monocytes: { ref: '2-10', sanityMax: 100 },
    basophils: { ref: '0-1', sanityMax: 100 },
    hba1c: { ref: '< 5.7', sanityMax: 25 },
    averageGlucose: { ref: '73-140', sanityMax: 800 },
    fastingSugar: { ref: '70-100', sanityMax: 900 },
    sugarPp: { ref: '<140', sanityMax: 900 },
    sugarRandom: { ref: '<140', sanityMax: 900 },
    cholesterol: { ref: '<200', sanityMax: 1000 },
    triglyceride: { ref: '<150', sanityMax: 3000 },
    hdl: { ref: '40-60', sanityMax: 150 },
    ldl: { ref: '0-100', sanityMax: 600 },
    vldl: { ref: '5 - 40', sanityMax: 500 },
    totalBilirubin: { ref: '0.0-1.2', sanityMax: 40 },
    directBilirubin: { ref: '0.0-0.3', sanityMax: 30 },
    indirectBilirubin: { ref: '0.2-0.7', sanityMax: 30 },
    sgot: { ref: '0-40', sanityMax: 5000 },
    sgpt: { ref: '0-41', sanityMax: 5000 },
    alkPhosphatase: { ref: '40-129', sanityMax: 3000 },
    tProtein: { ref: '6.4-8.3', sanityMax: 20 },
    albumin: { ref: '3.5-5.2', sanityMax: 10 },
    t3: { ref: '80-200', sanityMax: 1000 },
    t4: { ref: '5.1-14.1', sanityMax: 200 },
    tsh: { ref: '0.13-6.33', sanityMax: 200 },
    freeT3: { ref: '2.0-4.4', sanityMax: 50 },
    freeT4: { ref: '0.93-1.7', sanityMax: 20 },
    freeTsh: { ref: '0.4-4.5', sanityMax: 200 },
    iron: { ref: isFemale ? '37-145' : '59-158', sanityMax: 500 },
    uibc: { ref: '63 - 433', sanityMax: 1000 },
    tibc: { ref: '250 - 400', sanityMax: 1000 },
    transferrinSat: { ref: '15-55', sanityMax: 100 },
    bloodUrea: { ref: '21-40.0', sanityMax: 400 },
    creatinine: { ref: isFemale ? '0.6-1.1' : '0.7-1.2', sanityMax: 30 },
    uricAcid: { ref: isFemale ? '2.6-6.0' : '3.4-7.0', sanityMax: 25 },
    sodium: { ref: '136-145', sanityMax: 200 },
    potassium: { ref: '3.7-5.5', sanityMax: 12 },
    calcium: { ref: '8.6-10.0', sanityMax: 20 },
    vitaminD: { ref: '30-100', sanityMax: 300 },
    vitaminB12: { ref: '200-900', sanityMax: 5000 },
    troponinT: { ref: '< 0.014', sanityMax: 50 },
    troponinI: { ref: '< 0.04', sanityMax: 50 },
    lh: { ref: isFemale ? '2.4-12.6' : '1.5-9.3', sanityMax: 250 },
    fsh: { ref: isFemale ? '3.5-12.5' : '1.4-18.1', sanityMax: 250 },
    prolactin: { ref: isFemale ? '2.8-29.2' : '2.1-17.7', sanityMax: 1000 },
    psa: { ref: '< 4.0', sanityMax: 500 },
  };
}
