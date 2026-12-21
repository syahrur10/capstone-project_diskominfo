/** GET /api/me — siapa yang sedang login (untuk menampilkan nama di header). */
const auth = require('./_lib/auth');

module.exports = function handler(req, res) {
  const s = auth.readAnySession(req);
  if (!s) return auth.sendJson(res, 401, { ok: false });
  return auth.sendJson(res, 200, { ok: true, name: s.name, role: s.role });
};
