/** POST /api/logout — hapus cookie sesi. */
const auth = require('./_lib/auth');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') return auth.sendJson(res, 405, { ok: false, message: 'Metode tidak diizinkan.' }, { Allow: 'POST' });
  return auth.sendJson(res, 200, { ok: true }, { 'Set-Cookie': auth.clearCookie(req) });
};
