/**
 * auth.js — utilitas login admin (tanpa dependensi, hanya modul bawaan Node).
 * - Sandi disimpan sebagai hash scrypt (bukan teks biasa).
 * - Sesi = cookie HttpOnly bertanda tangan HMAC-SHA256 (stateless, cocok untuk Vercel).
 * Folder berawalan "_" tidak dijadikan endpoint oleh Vercel.
 */
const crypto = require('crypto');

const COOKIE = 'admin_session';
const SESSION_SECONDS = 60 * 60 * 8; // sesi berlaku 8 jam

// Akun admin. Bisa ditimpa lewat Environment Variable di Vercel (disarankan).
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'cpftikelompok01@gmail.com').trim().toLowerCase();
const ADMIN_HASH =
  process.env.ADMIN_PASSWORD_HASH ||
  'scrypt$b9548dbbaa837c6b92ad8d6b3cceb095$ea22222b9c1f024d2efdaa70a45da4f685bf4d04ff59549c2b4fd853be307b486506471f1d2ac3055e75c30786c11d02c1fbedc5887426d6444f618554b11752';

function secret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV !== 'production') return 'dev-only-secret-ganti-di-produksi';
  return null; // produksi tanpa AUTH_SECRET -> login ditolak (fail closed)
}

function verifyPassword(password, stored) {
  try {
    const [scheme, saltHex, hashHex] = String(stored).split('$');
    if (scheme !== 'scrypt') return false;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/** Cek kredensial. Selalu menjalankan scrypt agar waktu respons tidak membocorkan email mana yang benar. */
function checkCredentials(email, password) {
  const emailOk = String(email || '').trim().toLowerCase() === ADMIN_EMAIL;
  const passOk = verifyPassword(password, ADMIN_HASH);
  return emailOk && passOk;
}

const b64 = (buf) => Buffer.from(buf).toString('base64url');
const sign = (data, key) => crypto.createHmac('sha256', key).update(data).digest('base64url');

function createToken() {
  const key = secret();
  if (!key) throw new Error('AUTH_SECRET belum diatur');
  const payload = b64(JSON.stringify({ sub: ADMIN_EMAIL, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }));
  return payload + '.' + sign(payload, key);
}

function readSession(req) {
  const key = secret();
  if (!key) return null;
  const raw = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const token = decodeURIComponent(raw.slice(COOKIE.length + 1));
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const good = sign(payload, key);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() / 1000 && data.sub === ADMIN_EMAIL ? data : null;
  } catch {
    return null;
  }
}

function isHttps(req) {
  return req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
}

function sessionCookie(req, token) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${isHttps(req) ? '; Secure' : ''}`;
}
function clearCookie(req) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${isHttps(req) ? '; Secure' : ''}`;
}

/* Pembatas percobaan login per IP (per instance server; cukup untuk meredam tebak sandi sederhana) */
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000, MAX_FAILS = 5;
function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}
function isLocked(req) {
  const a = attempts.get(clientIp(req));
  return !!a && a.count >= MAX_FAILS && Date.now() - a.first < WINDOW_MS;
}
function recordFail(req) {
  const ip = clientIp(req), now = Date.now(), a = attempts.get(ip);
  if (!a || now - a.first >= WINDOW_MS) attempts.set(ip, { count: 1, first: now });
  else a.count += 1;
}
function clearFails(req) { attempts.delete(clientIp(req)); }

function readBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') { try { return Promise.resolve(JSON.parse(req.body)); } catch { return Promise.resolve({}); } }
    return Promise.resolve(req.body);
  }
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 10_000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}

function sendJson(res, status, obj, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  Object.entries(extraHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(obj));
}

/** Tolak permintaan lintas-situs (Origin harus sama dengan Host). */
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}

/** Pastikan admin sudah login. Jika tidak, kirim 401 dan kembalikan null. */
function requireAdmin(req, res) {
  const session = readSession(req);
  if (!session) { sendJson(res, 401, { ok: false, message: 'Sesi berakhir. Silakan login lagi.' }); return null; }
  return session;
}

/** Baca isi mentah (untuk unggah foto). Maks 4 MB. */
function readRaw(req, max = 4 * 1024 * 1024) {
  if (Buffer.isBuffer(req.body)) return Promise.resolve(req.body.length <= max ? req.body : null);
  return new Promise((resolve) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > max) { resolve(null); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', () => resolve(null));
  });
}

module.exports = {
  sameOrigin, requireAdmin, readRaw,
  ADMIN_EMAIL, SESSION_SECONDS, secret, checkCredentials, createToken, readSession,
  sessionCookie, clearCookie, isLocked, recordFail, clearFails, readBody, sendJson,
};
