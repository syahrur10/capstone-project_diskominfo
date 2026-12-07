/** POST /api/upload?folder=galeri|slider|berita|situs — badan = berkas gambar (jpg/png/webp, maks 4 MB). */
const auth = require('./_lib/auth');
const store = require('./_lib/store');

function detect(b) {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 12 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 12 && b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

module.exports = async function handler(req, res) {
  if (!auth.requireAdmin(req, res)) return;
  if (req.method !== 'POST' || !auth.sameOrigin(req)) return auth.sendJson(res, 400, { ok: false, message: 'Permintaan tidak valid.' });
  if (!store.mode()) return auth.sendJson(res, 503, { ok: false, message: store.NOT_READY });
  try {
    const folder = (new URL(req.url, 'http://x').searchParams.get('folder') || 'situs').replace(/[^a-z]/g, '') || 'situs';
    const buf = await auth.readRaw(req);
    if (!buf) return auth.sendJson(res, 413, { ok: false, message: 'Ukuran foto terlalu besar (maks 4 MB).' });
    const ext = detect(buf);
    if (!ext) return auth.sendJson(res, 415, { ok: false, message: 'Format harus JPG, PNG, atau WebP.' });
    return auth.sendJson(res, 200, { ok: true, url: await store.putImage(buf, ext, folder) });
  } catch (e) {
    console.error('upload:', e);
    return auth.sendJson(res, 500, { ok: false, message: 'Gagal mengunggah: ' + (e.message || 'kesalahan server') });
  }
};
