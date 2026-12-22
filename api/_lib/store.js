/**
 * store.js — penyimpanan konten & foto.
 * - Produksi (Vercel): Vercel Blob (aktif otomatis jika BLOB_READ_WRITE_TOKEN ada).
 * - Lokal (npm run dev) : folder .data/ di proyek (tanpa perlu setup).
 * Konten disimpan sebagai berkas JSON ber-versi (content/v<waktu>.json), sehingga tidak pernah
 * tersangkut cache CDN. Versi lama dibersihkan, 5 terbaru disimpan.
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.cwd(), '.data');
const UP_DIR = path.join(DATA_DIR, 'uploads');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

function mode() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob';
  if (process.env.NODE_ENV !== 'production') return 'local';
  return null;
}

const NOT_READY = 'Penyimpanan belum aktif. Buat "Blob" store di Vercel (Storage) dan hubungkan ke proyek ini, lalu Redeploy.';

const byNewest = (a, b) => (a.pathname < b.pathname ? 1 : -1);

async function getOverrides() {
  const m = mode();
  if (m === 'local') {
    try { return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8')); } catch { return {}; }
  }
  if (m === 'blob') {
    const { list } = require('@vercel/blob');
    const { blobs } = await list({ prefix: 'content/', limit: 100 });
    if (!blobs.length) return {};
    const res = await fetch(blobs.sort(byNewest)[0].url, { cache: 'no-store' });
    return res.ok ? await res.json() : {};
  }
  return {};
}

async function setOverrides(obj) {
  const m = mode();
  const json = JSON.stringify(obj);
  if (m === 'local') {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONTENT_FILE, json);
    return;
  }
  if (m === 'blob') {
    const { put, list, del } = require('@vercel/blob');
    await put(`content/v${String(Date.now()).padStart(15, '0')}.json`, json, {
      access: 'public', contentType: 'application/json', addRandomSuffix: false, cacheControlMaxAge: 60,
    });
    const { blobs } = await list({ prefix: 'content/', limit: 100 });
    const old = blobs.sort(byNewest).slice(5);
    if (old.length) await del(old.map((b) => b.url));
    return;
  }
  throw new Error(NOT_READY);
}

/** Simpan satu foto, kembalikan URL-nya. */
async function putImage(buffer, ext, folder) {
  const m = mode();
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (m === 'local') {
    fs.mkdirSync(UP_DIR, { recursive: true });
    fs.writeFileSync(path.join(UP_DIR, name), buffer);
    return `/uploads/${name}`;
  }
  if (m === 'blob') {
    const { put } = require('@vercel/blob');
    const type = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[ext];
    const out = await put(`${folder}/${name}`, buffer, { access: 'public', contentType: type, addRandomSuffix: true });
    return out.url;
  }
  throw new Error(NOT_READY);
}

/** Akun user (sudah terenkripsi). null jika belum terdaftar. */
async function getUser(id) {
  const m = mode();
  if (m === 'local') {
    try { return fs.readFileSync(path.join(DATA_DIR, 'users', id)); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  }
  if (m === 'blob') {
    const { list } = require('@vercel/blob');
    const { blobs } = await list({ prefix: `users/${id}`, limit: 100 });
    if (!blobs.length) return null;
    // versi setelah ganti sandi (users/<id>/v...) didahulukan dari berkas pendaftaran awal
    const versions = blobs.filter((b) => b.pathname.startsWith(`users/${id}/`)).sort(byNewest);
    const res = await fetch((versions[0] || blobs[0]).url);
    if (!res.ok) throw new Error('Gagal membaca akun');
    return Buffer.from(await res.arrayBuffer());
  }
  throw new Error(NOT_READY);
}

/** Buat akun baru; gagal jika sudah ada (tidak pernah menimpa). */
async function createUser(id, data) {
  const m = mode();
  if (m === 'local') {
    fs.mkdirSync(path.join(DATA_DIR, 'users'), { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, 'users', id), data, { flag: 'wx' });
    return;
  }
  if (m === 'blob') {
    const { put } = require('@vercel/blob');
    await put(`users/${id}.bin`, data, { access: 'public', contentType: 'application/octet-stream', addRandomSuffix: false });
    return;
  }
  throw new Error(NOT_READY);
}

/** Ganti data akun (setelah reset sandi). Di Blob dibuat versi baru agar tidak tersangkut cache CDN. */
async function updateUser(id, data) {
  const m = mode();
  if (m === 'local') {
    fs.writeFileSync(path.join(DATA_DIR, 'users', id), data);
    return;
  }
  if (m === 'blob') {
    const { put, list, del } = require('@vercel/blob');
    await put(`users/${id}/v${String(Date.now()).padStart(15, '0')}.bin`, data, { access: 'public', contentType: 'application/octet-stream', addRandomSuffix: false });
    const { blobs } = await list({ prefix: `users/${id}/`, limit: 100 });
    const old = blobs.sort(byNewest).slice(1);
    if (old.length) await del(old.map((b) => b.url));
    return;
  }
  throw new Error(NOT_READY);
}

/** Semua id akun (untuk halaman Daftar User). */
async function listUserIds() {
  const m = mode();
  if (m === 'local') {
    try { return fs.readdirSync(path.join(DATA_DIR, 'users')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  }
  if (m === 'blob') {
    const { list } = require('@vercel/blob');
    const ids = new Set();
    let cursor;
    do {
      const page = await list({ prefix: 'users/', limit: 1000, cursor });
      page.blobs.forEach((b) => ids.add(b.pathname.slice(6).split(/[./]/)[0]));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return [...ids];
  }
  throw new Error(NOT_READY);
}

async function deleteUser(id) {
  const m = mode();
  if (m === 'local') { fs.rmSync(path.join(DATA_DIR, 'users', id), { force: true }); return; }
  if (m === 'blob') {
    const { list, del } = require('@vercel/blob');
    const { blobs } = await list({ prefix: `users/${id}`, limit: 100 });
    if (blobs.length) await del(blobs.map((b) => b.url));
    return;
  }
  throw new Error(NOT_READY);
}

/** Hanya untuk mode lokal: baca foto dari .data/uploads */
function localUpload(name) {
  if (!/^[\w.-]+$/.test(name)) return null;
  try { return fs.readFileSync(path.join(UP_DIR, name)); } catch { return null; }
}

module.exports = { mode, getOverrides, setOverrides, putImage, localUpload, getUser, createUser, updateUser, listUserIds, deleteUser, NOT_READY };
