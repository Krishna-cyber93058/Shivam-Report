const STORAGE_KEY = 'accuprobe_reports_v1';
const MAX_HISTORY_ITEMS = 50;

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
];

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

function compactReportPayload(data) {
  const patient = {};
  for (const key of PATIENT_KEYS) {
    if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
      patient[key] = data[key];
    }
  }

  const selected = data.selectedTests
    ? Object.keys(data.selectedTests).filter((k) => Boolean(data.selectedTests[k]))
    : [];

  const values = {};
  for (const [key, val] of Object.entries(data)) {
    if (key === 'selectedTests' || PATIENT_KEYS.includes(key) || key === 'savedAt') continue;
    if (val !== undefined && val !== null && val !== '') {
      values[key] = val;
    }
  }

  return { p: patient, s: selected, v: values };
}

function expandReportPayload(payload) {
  if (!payload || typeof payload !== 'object') return null;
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

export function buildReportQrUrl(encodedParam, reportId) {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  if (encodedParam) {
    return `${baseUrl}?r=${encodedParam}`;
  }
  if (reportId) {
    return `${baseUrl}?id=${encodeURIComponent(reportId)}`;
  }
  return baseUrl;
}

export function ensureReportId(data) {
  if (data?.reportId) return data.reportId;
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `ACP-${timePart}${randomPart}`;
}

export function getReportHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
