/**
 * GET /admin — pintu masuk admin. Jika sudah login, langsung membuka website asli dalam mode edit (/?edit=1).
 * Jika belum login, diarahkan ke halaman login. Alat edit-nya ada di assets/js/admin-edit.js
 * (hanya aktif untuk sesi admin yang valid; semua penyimpanan tetap diperiksa di server lewat /api/admin-content).
 */
const auth = require('./_lib/auth');

module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.statusCode = 302;
  res.setHeader('Location', auth.readSession(req) ? '/?edit=1' : '/pages/login.html');
  res.end();
};
