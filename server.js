import express from 'express';
import fs from 'fs';
import path from 'path';
import process from 'node:process';
import { fileURLToPath } from 'url';
import { SEED_REPORTS } from './src/data/seedReports.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'reports.json');
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = process.env.PORT || 3000;

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_REPORTS, null, 2), 'utf8');
  }
}

function readReports() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEED_REPORTS];
  } catch {
    return [...SEED_REPORTS];
  }
}

function writeReports(reports) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(reports, null, 2), 'utf8');
}

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/reports', (_req, res) => {
  res.json(readReports());
});

app.get('/api/reports/:id', (req, res) => {
  const reports = readReports();
  const report = reports.find((item) => item.reportId === req.params.id);
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }
  return res.json(report);
});

app.post('/api/reports', (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'Invalid report payload' });
  }

  const reportId =
    payload.reportId ||
    `ACP-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const entry = {
    ...payload,
    reportId,
    savedAt: new Date().toISOString(),
  };

  const reports = readReports().filter((item) => item.reportId !== reportId);
  reports.unshift(entry);
  writeReports(reports.slice(0, 200));

  return res.status(201).json(entry);
});

app.delete('/api/reports/:id', (req, res) => {
  const reports = readReports().filter((item) => item.reportId !== req.params.id);
  writeReports(reports);
  return res.json({ deleted: true, reports });
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

ensureDataFile();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Accuprobe server running at http://localhost:${PORT}`);
});
