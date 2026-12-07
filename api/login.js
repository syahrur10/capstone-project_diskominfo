/** POST /api/login — body JSON { email, password }. Berhasil -> set cookie sesi admin. */
const auth = require('./_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return auth.sendJson(res, 405, { ok: false, message: 'Metode tidak diizinkan.' }, { Allow: 'POST' });
  if (!auth.sameOrigin(req)) return auth.sendJson(res, 403, { ok: false, message: 'Permintaan ditolak.' });
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return auth.sendJson(res, 415, { ok: false, message: 'Permintaan tidak valid.' });
  if (!auth.secret()) return auth.sendJson(res, 500, { ok: false, message: 'Server belum dikonfigurasi (AUTH_SECRET belum diatur).' });
  if (auth.isLocked(req)) return auth.sendJson(res, 429, { ok: false, message: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });

  const { email, password } = await auth.readBody(req);
  if (!auth.checkCredentials(email, password)) {
    auth.recordFail(req);
    return auth.sendJson(res, 401, { ok: false, message: 'Email atau kata sandi salah.' });
  }
  auth.clearFails(req);
  return auth.sendJson(res, 200, { ok: true, redirect: '/admin' }, { 'Set-Cookie': auth.sessionCookie(req, auth.createToken()) });
};
