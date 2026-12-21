/** POST /api/login — body JSON { email, password }. Berhasil -> set cookie sesi (admin atau user). */
const auth = require('./_lib/auth');
const store = require('./_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return auth.sendJson(res, 405, { ok: false, message: 'Metode tidak diizinkan.' }, { Allow: 'POST' });
  if (!auth.sameOrigin(req)) return auth.sendJson(res, 403, { ok: false, message: 'Permintaan ditolak.' });
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return auth.sendJson(res, 415, { ok: false, message: 'Permintaan tidak valid.' });
  if (!auth.secret()) return auth.sendJson(res, 500, { ok: false, message: 'Server belum dikonfigurasi (AUTH_SECRET belum diatur).' });
  const { email, password } = await auth.readBody(req);
  if (auth.isLocked(req, email)) return auth.sendJson(res, 429, { ok: false, message: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });

  let user = null, redirect = '/';
  if (auth.checkCredentials(email, password)) {
    user = { sub: auth.ADMIN_EMAIL, role: 'admin', name: 'Admin' };
    redirect = '/admin';
  } else {
    const mail = String(email || '').trim().toLowerCase();
    try {
      const box = await store.getUser(auth.userId(mail));
      const account = box && auth.unseal(box);
      if (account && auth.verifyPassword(password, account.hash)) user = { sub: mail, role: 'user', name: account.name };
    } catch (e) {
      console.error('login:', e);
      return auth.sendJson(res, 500, { ok: false, message: 'Data akun tidak bisa dibaca. Coba lagi sebentar.' });
    }
  }
  if (!user) {
    auth.recordFail(req, email);
    return auth.sendJson(res, 401, { ok: false, message: 'Email atau kata sandi salah.' });
  }
  auth.clearFails(req, email);
  return auth.sendJson(res, 200, { ok: true, redirect }, { 'Set-Cookie': auth.sessionCookie(req, auth.createToken(user)) });
};
