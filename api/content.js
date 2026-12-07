/** GET /api/content — perubahan konten dari admin (publik, dibaca website). Kosong {} jika belum ada. */
const auth = require('./_lib/auth');
const store = require('./_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return auth.sendJson(res, 405, { ok: false }, { Allow: 'GET' });
  try {
    const data = await store.getOverrides();
    return auth.sendJson(res, 200, data, { 'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30' });
  } catch (e) {
    console.error('content:', e);
    return auth.sendJson(res, 200, {}, { 'Cache-Control': 'no-store' });
  }
};
