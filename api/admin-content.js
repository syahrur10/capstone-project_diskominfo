/**
 * Khusus admin.
 * GET /api/admin-content  -> { effective, mode }  (isi website saat ini = bawaan + perubahan admin)
 * PUT /api/admin-content  -> body { key, value }  simpan satu bagian (SITE, SLIDER, GALERI, ...)
 */
const auth = require('./_lib/auth');
const store = require('./_lib/store');
const schema = require('./_lib/schema');

module.exports = async function handler(req, res) {
  const session = auth.requireAdmin(req, res);
  if (!session) return;
  try {
    if (req.method === 'GET') {
      const overrides = await store.getOverrides();
      return auth.sendJson(res, 200, { ok: true, email: session.sub, mode: store.mode(), effective: schema.effective(overrides) });
    }
    if (req.method === 'PUT') {
      if (!auth.sameOrigin(req) || !/application\/json/i.test(req.headers['content-type'] || '')) return auth.sendJson(res, 400, { ok: false, message: 'Permintaan tidak valid.' });
      if (!store.mode()) return auth.sendJson(res, 503, { ok: false, message: store.NOT_READY });
      const { key, value } = await auth.readBody(req);
      let input = value;
      if (key === 'SITE' && value && typeof value === 'object') { // gabungkan dengan data saat ini agar kolom yang tidak dikirim tidak terhapus
        const cur = schema.effective(await store.getOverrides()).SITE || {};
        input = { ...cur, ...value, social: { ...(cur.social || {}), ...(value.social || {}) } };
      }
      const clean = schema.sanitize(key, input);
      if (clean === null) return auth.sendJson(res, 400, { ok: false, message: 'Data tidak valid.' });
      const overrides = await store.getOverrides();
      overrides[key] = clean;
      await store.setOverrides(overrides);
      return auth.sendJson(res, 200, { ok: true, value: schema.effective({ [key]: clean })[key] });
    }
    return auth.sendJson(res, 405, { ok: false }, { Allow: 'GET, PUT' });
  } catch (e) {
    console.error('admin-content:', e);
    return auth.sendJson(res, 500, { ok: false, message: 'Gagal menyimpan: ' + (e.message || 'kesalahan server') });
  }
};
