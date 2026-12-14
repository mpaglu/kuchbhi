// Kuch Bhi — web server and service-request API.
// No dependencies: uses Node's built-in http and sqlite modules (Node 22.13+).
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'kuchbhi.db');
const PUBLIC = path.join(__dirname, 'public');
// Site files kept at the repository root (so GitHub Pages can serve them too).
const ROOT_FILES = new Set(['index.html', 'content-writing.html', 'video-editing.html', 'photography.html', 'calligraphy.html', 'car-service.html', 'terms.html', 'og.png', 'favicon.png', 'apple-touch-icon.png', 'robots.txt', 'sitemap.xml']);

if (ADMIN_TOKEN.length < 12) {
  console.warn('Warning: ADMIN_TOKEN is not set (or shorter than 12 characters). The admin page and bookings list are disabled until you set it.');
}

// ---------- database ----------
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS bookings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    ref         TEXT NOT NULL UNIQUE,
    provider    TEXT NOT NULL,
    service     TEXT NOT NULL,
    name        TEXT NOT NULL,
    contact     TEXT NOT NULL,
    date        TEXT NOT NULL,
    budget      INTEGER,
    message     TEXT NOT NULL DEFAULT '',
    status      TEXT NOT NULL DEFAULT 'new',
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
const insertBooking = db.prepare(`INSERT INTO bookings (ref, provider, service, name, contact, date, budget, message)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
const listBookings = db.prepare('SELECT * FROM bookings ORDER BY id DESC LIMIT 500');
const setStatus = db.prepare('UPDATE bookings SET status = ? WHERE id = ?');
const STATUSES = ['new', 'confirmed', 'completed', 'cancelled'];

// ---------- helpers ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
  });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readJson(req, limit = 10_000) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('Request too large'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(Object.assign(new Error('Invalid JSON'), { status: 400 })); } });
    req.on('error', reject);
  });
}

function isAdmin(req) {
  if (ADMIN_TOKEN.length < 12) return false;
  const got = Buffer.from((req.headers.authorization || '').replace(/^Bearer /, ''));
  const want = Buffer.from(ADMIN_TOKEN);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

// Simple per-IP limit: 10 bookings per 10 minutes.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now(), win = 10 * 60_000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now); hits.set(ip, list);
  if (hits.size > 10_000) hits.clear();
  return list.length > 10;
}

const text = (v, max) => (typeof v === 'string' ? v.trim() : '').slice(0, max);

function validateBooking(b) {
  const out = {
    provider: text(b.provider, 80), service: text(b.service, 60), name: text(b.name, 80),
    contact: text(b.contact, 120), date: text(b.date, 10), message: text(b.message, 2000),
    budget: b.budget === '' || b.budget == null ? null : Number(b.budget),
  };
  const errors = [];
  if (!out.service) errors.push('service is required');
  if (out.name.length < 2) errors.push('name is required');
  if (out.contact.length < 5) errors.push('a phone number or email is required');
  if (!out.date) { /* date is optional */ }
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(out.date) || isNaN(Date.parse(out.date))) errors.push('date must be YYYY-MM-DD');
  else {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [y, m, d] = out.date.split('-').map(Number);
    if (new Date(y, m - 1, d) < new Date(today.getTime() - 86_400_000)) errors.push('date is in the past');
  }
  if (out.budget !== null && (!Number.isFinite(out.budget) || out.budget < 0 || out.budget > 100_000_000)) errors.push('budget must be a positive number');
  if (out.budget !== null) out.budget = Math.round(out.budget);
  return { out, errors };
}

function newRef() {
  return 'KB-' + crypto.randomBytes(4).toString('hex').toUpperCase();
}

// ---------- routes ----------
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;

  if (p === '/api/health') return send(res, 200, { ok: true });

  if (p === '/api/bookings' && req.method === 'POST') {
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
    if (rateLimited(ip)) return send(res, 429, { error: 'Too many requests. Please try again in a few minutes.' });
    const body = await readJson(req);
    if (body.website) return send(res, 201, { ref: newRef() }); // honeypot field filled in by bots
    const { out, errors } = validateBooking(body);
    if (errors.length) return send(res, 400, { error: 'Please check: ' + errors.join(', ') + '.' });
    const ref = newRef();
    insertBooking.run(ref, out.provider, out.service, out.name, out.contact, out.date, out.budget, out.message);
    console.log(`New request ${ref}: ${out.service}`);
    return send(res, 201, { ref });
  }

  if (p === '/api/bookings' && req.method === 'GET') {
    if (!isAdmin(req)) return send(res, 401, { error: 'Unauthorized' });
    return send(res, 200, { bookings: listBookings.all() });
  }

  const m = p.match(/^\/api\/bookings\/(\d+)$/);
  if (m && req.method === 'PATCH') {
    if (!isAdmin(req)) return send(res, 401, { error: 'Unauthorized' });
    const { status } = await readJson(req);
    if (!STATUSES.includes(status)) return send(res, 400, { error: 'status must be one of ' + STATUSES.join(', ') });
    const r = setStatus.run(status, Number(m[1]));
    return r.changes ? send(res, 200, { ok: true }) : send(res, 404, { error: 'Not found' });
  }

  if (p.startsWith('/api/')) return send(res, 404, { error: 'Not found' });

  // static files
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' });
  // index.html lives at the repository root so GitHub Pages can serve it too.
  const ROOT_INDEX = path.join(__dirname, 'index.html');
  const rel = p === '/admin' ? 'admin.html' : decodeURIComponent(p).replace(/^\/+/, '');
  const MEDIA = path.join(__dirname, 'media');
  const file = p === '/' ? ROOT_INDEX : ROOT_FILES.has(rel) ? path.join(__dirname, rel) : rel.startsWith('media/') ? path.join(__dirname, rel) : path.join(PUBLIC, rel);
  if (!ROOT_FILES.has(rel) && file !== ROOT_INDEX && !file.startsWith(PUBLIC + path.sep) && !file.startsWith(MEDIA + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Not found', 'text/plain');
    send(res, 200, data, MIME[path.extname(file)] || 'application/octet-stream');
  });
}

http.createServer((req, res) => {
  handle(req, res).catch(err => {
    if (!res.headersSent) send(res, err.status || 500, { error: err.status ? err.message : 'Server error' });
    if (!err.status) console.error(err);
  });
}).listen(PORT, () => console.log(`Kuch Bhi running at http://localhost:${PORT}`));
