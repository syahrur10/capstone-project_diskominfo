/** POST /api/register — body JSON { name, email, password }. Membuat akun user lalu langsung login. */
const auth = require('./_lib/auth');
const store = require('./_lib/store');

module.exports = async function handler(req, res) {
  const fail = (status, message) => auth.sendJson(res, status, { ok: false, message });
  if (req.method !== 'POST') return auth.sendJson(res, 405, { ok: false, message: 'Metode tidak diizinkan.' }, { Allow: 'POST' });
  if (!auth.sameOrigin(req)) return fail(403, 'Permintaan ditolak.');
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return fail(415, 'Permintaan tidak valid.');
  if (!auth.secret()) return fail(500, 'Server belum dikonfigurasi (AUTH_SECRET belum diatur).');
  if (!store.mode()) return fail(503, store.NOT_READY);
  if (auth.tooManySignups(req)) return fail(429, 'Terlalu banyak pendaftaran. Coba lagi 15 menit lagi.');

  const body = await auth.readBody(req);
  const name = String(body.name || '').replace(/\s+/g, ' ').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (name.length < 2 || name.length > 60) return fail(400, 'Nama harus 2 sampai 60 huruf.');
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, 'Format email belum benar.');
  if (password.length < 8 || password.length > 100) return fail(400, 'Kata sandi minimal 8 karakter.');

  const taken = () => fail(409, 'Email ini sudah terdaftar. Silakan masuk.');
  if (email === auth.ADMIN_EMAIL) return taken();
  try {
    const id = auth.userId(email);
    if (await store.getUser(id)) return taken();
    await store.createUser(id, auth.seal({ name, email, hash: auth.hashPassword(password), createdAt: new Date().toISOString() }));
    const token = auth.createToken({ sub: email, role: 'user', name });
    return auth.sendJson(res, 201, { ok: true, redirect: '/' }, { 'Set-Cookie': auth.sessionCookie(req, token) });
  } catch (e) {
    console.error('register:', e);
    return fail(500, 'Akun gagal dibuat. Coba lagi sebentar.');
  }
};
