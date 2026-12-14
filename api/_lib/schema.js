/**
 * schema.js — validasi & pembersihan data konten dari panel admin.
 * Semua teks dibersihkan dari < dan >, semua tautan dibatasi ke http(s)/relatif.
 * Juga memuat data bawaan (assets/js/data/content.js) agar panel admin tahu isi awal website.
 */
const fs = require('fs');
const path = require('path');

const text = (v, max = 300) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, max);
const url = (v) => { const s = String(v ?? '').trim(); return /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(s) ? s.slice(0, 1000) : ''; };
const img = (v) => {
  const s = String(v ?? '').trim();
  return /^(https?:\/\/|\/uploads\/|\/assets\/images\/)/i.test(s) || /^[\w.\- ]+\.(jpe?g|png|webp|gif|svg)$/i.test(s) ? s.slice(0, 1000) : '';
};
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : '');
const icon = (v) => (/^[a-z]{2,12}$/.test(String(v)) ? String(v) : 'image');
const arr = (v, fn, max = 200) => (Array.isArray(v) ? v.slice(0, max).map(fn) : null);
const compact = (o) => Object.fromEntries(Object.entries(o).filter(([, x]) => x !== '' && x !== undefined));

const SCHEMA = {
  SITE: (v) => ({
    name: text(v.name, 100), city: text(v.city, 60), address: text(v.address, 300), email: text(v.email, 120), phone: text(v.phone, 40),
    kepsek: text(v.kepsek, 100), fotoKepsek: img(v.fotoKepsek), fotoGedung: img(v.fotoGedung), oldSite: url(v.oldSite),
    social: Object.fromEntries(['facebook', 'twitter', 'youtube', 'instagram'].map((k) => [k, url(v.social?.[k]) || '#'])),
  }),
  STATS: (v) => arr(v, (x) => ({ n: /^\d+$/.test(String(x.n).trim()) ? Number(x.n) : text(x.n, 10), s: text(x.s, 5), l: text(x.l, 80) }), 12),
  BERITA: (v) => arr(v, (x) => compact({ tag: text(x.tag, 40), title: text(x.title, 150), date: date(x.date), icon: icon(x.icon), img: img(x.img), text: text(x.text, 1000) })),
  LOMBA: (v) => arr(v, (x) => compact({ tag: text(x.tag, 40), title: text(x.title, 150), icon: icon(x.icon), img: img(x.img), text: text(x.text, 1000) })),
  PENGUMUMAN: (v) => arr(v, (x) => compact({ title: text(x.title, 150), date: date(x.date), kategori: ['akademik', 'libur', 'kegiatan'].includes(x.kategori) ? x.kategori : undefined, text: text(x.text, 2000) })),
  GALERI: (v) => arr(v, (x) => ({ cat: text(x.cat, 40) || 'Kegiatan', title: text(x.title, 120), img: img(x.img) }), 500),
  SLIDER: (v) => arr(v, (x) => compact({
    type: x.type === 'default' ? 'default' : 'flyer', img: img(x.img), alt: text(x.alt, 150), href: url(x.href),
    aktif: x.aktif === false ? false : undefined, mulai: date(x.mulai), selesai: date(x.selesai),
  }), 30),
  KURIKULUM: (v) => arr(v, (x) => ({ m: text(x.m, 120), k: text(x.k, 40) }), 60),
  TAUTAN: (v) => arr(v, (x) => ({ label: text(x.label, 100), href: url(x.href) }), 30),
  // Tulisan tetap di halaman: { "<halaman>|<teks asli>": "teks baru" atau ["poin", ...] }
  TEKS: (v) => {
    const out = {};
    if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
    for (const [k, x] of Object.entries(v).slice(0, 800)) {
      const key = text(k, 300); if (!key) continue;
      if (Array.isArray(x)) out[key] = x.slice(0, 40).map((t) => (t && typeof t === 'object' ? { i: icon(t.i), t: text(t.t, 100), p: text(t.p, 500) } : text(t, 500))).filter((t) => (typeof t === 'object' ? t.t : t));
      else if (typeof x === 'string') { const t = text(x, 3000); if (t) out[key] = t; }
    }
    return out;
  },
};

/** Bersihkan satu bagian konten. Mengembalikan null jika bentuknya tidak valid. */
function sanitize(key, value) {
  if (!Object.prototype.hasOwnProperty.call(SCHEMA, key)) return null;
  if (key === 'SITE') return value && typeof value === 'object' && !Array.isArray(value) ? SCHEMA.SITE(value) : null;
  return SCHEMA[key](value);
}

/** Data bawaan dari content.js (berkas data murni, dibaca & dijalankan apa adanya). */
let defaultsCache;
function defaults() {
  if (defaultsCache) return defaultsCache;
  try {
    const file = path.join(__dirname, '..', '..', 'assets', 'js', 'data', 'content.js');
    const code = fs.readFileSync(file, 'utf8').split(/export async function loadLive/)[0].replace(/^export const /gm, 'const ').replace(/^export \{[^}]*\};?/gm, '');
    // eslint-disable-next-line no-new-func
    defaultsCache = new Function(`${code}\nreturn { SITE, STATS, BERITA, PENGUMUMAN, LOMBA, GALERI, SLIDER, KURIKULUM, TAUTAN, TEKS };`)();
  } catch (e) {
    console.error('Gagal membaca data bawaan:', e.message);
    defaultsCache = {};
  }
  return defaultsCache;
}

/** Gabungan data bawaan + perubahan dari admin. */
function effective(overrides) {
  const d = JSON.parse(JSON.stringify(defaults()));
  const o = overrides || {};
  for (const k of Object.keys(SCHEMA)) {
    if (o[k] === undefined) continue;
    d[k] = k === 'SITE' ? { ...d.SITE, ...o.SITE, social: { ...(d.SITE?.social || {}), ...(o.SITE?.social || {}) } } : o[k];
  }
  return d;
}

module.exports = { sanitize, defaults, effective };
