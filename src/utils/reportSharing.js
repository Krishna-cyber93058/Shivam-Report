import { SEED_REPORTS } from '../data/seedReports.js';

const STORAGE_KEY = 'accuprobe_reports_v1';
const MAX_HISTORY_ITEMS = 100;
export const MAX_QR_URL_LENGTH = 1800;

const PATIENT_KEYS = [
  'reportId',
  'patientName',
  'ageGender',
  'referedBy',
  'barcodeNo',
  'labNo',
  'reportDate',
  'sampleRecDate',
  'sampleCollDate',
  'regDate',
  'gender',
  'patientPhone',
];

const TEST_FIELD_GROUPS = {
  haematology: [
    'haemoglobin', 'tlc', 'rbc', 'hct', 'mcv', 'mch', 'mchc',
    'polymorphs', 'lymphocytes', 'eosinophils', 'monocytes', 'basophils',
    'absNeutrophil', 'absLymphocyte', 'absEosinophil', 'absMonocyte', 'absBasophil',
    'plateletCount', 'mpv', 'pdw', 'pct', 'rdwCv', 'rdwSd',
    'mentzerIndex', 'rdwi', 'greenKingIndex', 'nlr', 'lmr', 'plr',
  ],
  hba1c: ['hba1c', 'averageGlucose'],
  fastingSugar: ['fastingSugar', 'sugarPp'],
  randomSugar: ['sugarRandom'],
  lipidProfile: [
    'cholesterol', 'triglyceride', 'hdl', 'ldl', 'vldl',
    'ldlHdlRatio', 'hdlLdlRatio', 'cholHdlRatio', 'nonHdlCholesterol',
  ],
  liverPanel: [
    'totalBilirubin', 'directBilirubin', 'indirectBilirubin',
    'sgot', 'sgpt', 'alkPhosphatase', 'tProtein', 'albumin', 'globulin',
    'agRatio', 'gammaGt', 'sgotSgptRatio',
  ],
  thyroid: ['t3', 't4', 'tsh'],
  tshOnly: ['tsh'],
  freeThyroid: ['freeT3', 'freeT4', 'freeTsh'],
  ironPanel: ['iron', 'tibc', 'uibc', 'transferrinSat'],
  kidneyPanel: [
    'bloodUrea', 'creatinine', 'uricAcid', 'sodium', 'potassium', 'chloride',
    'calcium', 'phosphorus', 'bun', 'bunCreatinineRatio', 'ureaCreatinineRatio', 'egfr',
  ],
  vitaminD: ['vitaminD'],
  vitaminB12: ['vitaminB12'],
  troponinT: ['troponinT'],
  troponinI: ['troponinI'],
  lh: ['lh'],
  fsh: ['fsh'],
  prolactin: ['prolactin'],
  psa: ['psa'],
  urineRm: [
    'urineColour', 'urineAppearance', 'urineSpGravity', 'urinePh',
    'urineProtein', 'urineGlucose', 'urineKetone', 'urineBlood',
    'urineBilirubin', 'urineUrobilinogen', 'urineNitrite', 'urineLeukocyte',
    'urinePusCells', 'urineRbc', 'urineEpithelial',
    'urineCasts', 'urineCrystals', 'urineBacteria',
  ],
  urineCulture: [
    'urineCultureSpecimen', 'urineCultureGrowth', 'urineCultureOrganism',
    'urineCultureColonyCount', 'urineCultureSensitive', 'urineCultureResistant',
    'urineCultureIntermediate',
  ],
  mpCard: ['mpPf', 'mpPv'],
  typhoid: ['widalO', 'widalH', 'widalAh', 'widalBh', 'typhidotIgm', 'typhidotIgg'],
  dengue: ['dengueNs1', 'dengueIgm', 'dengueIgg'],
  viralMarker: ['hiv', 'hcv', 'hbsag'],
};

const ALL_TEST_KEYS = Object.keys(TEST_FIELD_GROUPS);
const ALL_VALUE_KEYS = Array.from(new Set(Object.values(TEST_FIELD_GROUPS).flat()));

function bytesToBase64Url(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getAllowedFieldKeys(selectedTests) {
  if (!selectedTests) {
    return new Set(ALL_VALUE_KEYS);
  }
  const allowed = new Set();
  for (const [testKey, fields] of Object.entries(TEST_FIELD_GROUPS)) {
    if (selectedTests[testKey]) {
      for (const field of fields) {
        allowed.add(field);
      }
    }
  }
  return allowed;
}

// Compact v2 payload: encodes only selected tests' fields and maps keys to short base-36 indices
function compactReportPayload(data) {
  const patient = [];
  for (let i = 0; i < PATIENT_KEYS.length; i += 1) {
    const val = data[PATIENT_KEYS[i]];
    patient.push(val !== undefined && val !== null ? String(val) : '');
  }

  const selectedIndices = [];
  if (data.selectedTests) {
    for (let i = 0; i < ALL_TEST_KEYS.length; i += 1) {
      if (data.selectedTests[ALL_TEST_KEYS[i]]) {
        selectedIndices.push(i);
      }
    }
  }

  const allowedFields = getAllowedFieldKeys(data.selectedTests);
  const values = {};
  for (let i = 0; i < ALL_VALUE_KEYS.length; i += 1) {
    const key = ALL_VALUE_KEYS[i];
    if (!allowedFields.has(key)) continue;
    const val = data[key];
    if (val !== undefined && val !== null && val !== '') {
      values[i.toString(36)] = val;
    }
  }

  return { v2: 1, p: patient, s: selectedIndices, d: values };
}

function expandReportPayload(payload) {
  if (!payload || typeof payload !== 'object') return null;

  // Compact v2 format
  if (payload.v2 === 1 && Array.isArray(payload.p)) {
    const patientObj = {};
    for (let i = 0; i < PATIENT_KEYS.length; i += 1) {
      if (payload.p[i]) {
        patientObj[PATIENT_KEYS[i]] = payload.p[i];
      }
    }

    const selectedTests = {};
    if (Array.isArray(payload.s)) {
      for (const idx of payload.s) {
        const key = ALL_TEST_KEYS[idx];
        if (key) selectedTests[key] = true;
      }
    }

    const valuesObj = {};
    if (payload.d && typeof payload.d === 'object') {
      for (const [shortIdx, val] of Object.entries(payload.d)) {
        const idx = parseInt(shortIdx, 36);
        const key = ALL_VALUE_KEYS[idx];
        if (key) valuesObj[key] = val;
      }
    }

    return {
      ...patientObj,
      ...valuesObj,
      selectedTests,
    };
  }

  // Legacy v1 format compatibility
  const selectedTests = {};
  if (Array.isArray(payload.s)) {
    for (const key of payload.s) {
      selectedTests[key] = true;
    }
  }
  return {
    ...(payload.p || {}),
    ...(payload.v || {}),
    selectedTests,
  };
}

export function encodeReportSync(data) {
  const compact = compactReportPayload(data);
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return 'u.' + bytesToBase64Url(bytes);
}

export async function encodeReportParam(data) {
  const compact = compactReportPayload(data);
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);

  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const compressedBuffer = await new Response(stream).arrayBuffer();
      const compressedBytes = new Uint8Array(compressedBuffer);
      return 'z.' + bytesToBase64Url(compressedBytes);
    } catch {
      // Fall back to uncompressed UTF-8 base64url
    }
  }

  return 'u.' + bytesToBase64Url(bytes);
}

export async function decodeReportParam(param) {
  if (!param || typeof param !== 'string') return null;

  try {
    if (param.startsWith('z.') && typeof DecompressionStream !== 'undefined') {
      const bytes = base64UrlToBytes(param.slice(2));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const decompressedText = await new Response(stream).text();
      return expandReportPayload(JSON.parse(decompressedText));
    }

    const raw = param.startsWith('u.') ? param.slice(2) : param;
    const bytes = base64UrlToBytes(raw);
    const json = new TextDecoder().decode(bytes);
    return expandReportPayload(JSON.parse(json));
  } catch {
    return null;
  }
}

/**
 * Always returns a QR-safe URL <= MAX_QR_URL_LENGTH so QRCodeSVG never throws RangeError: Data too long.
 * Falls back to short ?id=<reportId> (backed by Express API & localStorage) when inline payload is large.
 */
export function buildReportQrUrl(encodedParam, reportId) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const baseUrl = `${origin}${pathname}`;
  const shortIdUrl = reportId ? `${baseUrl}?id=${encodeURIComponent(reportId)}` : baseUrl;

  if (encodedParam) {
    const inlineUrl = `${baseUrl}?r=${encodedParam}`;
    if (inlineUrl.length <= MAX_QR_URL_LENGTH) {
      return inlineUrl;
    }
  }

  return shortIdUrl;
}

export function ensureReportId(data) {
  if (data?.reportId) return data.reportId;
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `ACP-${timePart}${randomPart}`;
}

function mergeSeedWithLocal(localList) {
  const existingIds = new Set(localList.map((item) => item.reportId));
  const missingSeeds = SEED_REPORTS.filter((seed) => !existingIds.has(seed.reportId));
  if (missingSeeds.length === 0) return localList;
  return [...localList, ...missingSeeds];
}

export function getReportHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_REPORTS));
      return [...SEED_REPORTS];
    }
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : [];
    const merged = mergeSeedWithLocal(list);
    if (merged.length !== list.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return [...SEED_REPORTS];
  }
}

export function saveReportToHistory(data) {
  try {
    const reportId = ensureReportId(data);
    const entry = {
      ...data,
      reportId,
      savedAt: new Date().toISOString(),
    };
    const existing = getReportHistory().filter((item) => item.reportId !== reportId);
    const updated = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return entry;
  } catch {
    return { ...data, reportId: ensureReportId(data) };
  }
}

export function getReportById(reportId) {
  if (!reportId) return null;
  return getReportHistory().find((item) => item.reportId === reportId) || null;
}

export function deleteReportFromHistory(reportId) {
  try {
    const updated = getReportHistory().filter((item) => item.reportId !== reportId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

// ==================== BACKEND API SYNC HELPERS ====================

export async function fetchReportsWithFallback() {
  try {
    const res = await fetch('/api/reports');
    if (res.ok) {
      const serverReports = await res.json();
      if (Array.isArray(serverReports)) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(serverReports.slice(0, MAX_HISTORY_ITEMS)));
        } catch {
          // ignore storage quota errors
        }
        return serverReports;
      }
    }
  } catch {
    // Backend unavailable, fall back to localStorage + seed
  }
  return getReportHistory();
}

export async function saveReportWithBackend(data) {
  const localSaved = saveReportToHistory(data);
  try {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(localSaved),
    });
    if (res.ok) {
      const serverSaved = await res.json();
      saveReportToHistory(serverSaved);
      return serverSaved;
    }
  } catch {
    // Backend unavailable, localStorage copy still works
  }
  return localSaved;
}

export async function fetchReportByIdWithFallback(reportId) {
  if (!reportId) return null;
  try {
    const res = await fetch(`/api/reports/${encodeURIComponent(reportId)}`);
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Backend unavailable
  }
  return getReportById(reportId);
}

export async function deleteReportWithBackend(reportId) {
  const localUpdated = deleteReportFromHistory(reportId);
  try {
    const res = await fetch(`/api/reports/${encodeURIComponent(reportId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const payload = await res.json();
      if (Array.isArray(payload.reports)) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.reports.slice(0, MAX_HISTORY_ITEMS)));
        } catch {
          // ignore
        }
        return payload.reports;
      }
    }
  } catch {
    // Backend unavailable
  }
  return localUpdated;
}
