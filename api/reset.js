/** POST /api/reset — body { token, password }. Menyimpan kata sandi baru. */
const auth = require('./_lib/auth');
const store = require('./_lib/store');

module.exports = async function handler(req, res) {
  const reply = (status, message) => auth.sendJson(res, status, { ok: status < 400, message });
  if (req.method !== 'POST') return reply(405, 'Metode tidak diizinkan.');
  if (!auth.sameOrigin(req)) return reply(403, 'Permintaan ditolak.');
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return reply(415, 'Permintaan tidak valid.');
  if (!auth.secret() || !store.mode()) return reply(503, 'Server belum dikonfigurasi.');

  const { token, password } = await auth.readBody(req);
  const pw = String(password || '');
  if (pw.length < 8 || pw.length > 100) return reply(400, 'Kata sandi minimal 8 karakter.');
  const expired = () => reply(400, 'Tautan sudah tidak berlaku. Minta tautan baru.');
  try {
    const data = auth.readResetToken(token);
    if (!data) return expired();
    const id = auth.userId(data.sub);
    const box = await store.getUser(id);
    const account = box && auth.unseal(box);
    if (!account || auth.fingerprint(account.hash) !== data.v) return expired();
    await store.updateUser(id, auth.seal({ ...account, hash: auth.hashPassword(pw) }));
    auth.clearFails(req, data.sub);
    return reply(200, 'Kata sandi sudah diganti. Silakan masuk.');
  } catch (e) {
    console.error('reset:', e);
    return reply(500, 'Kata sandi gagal diganti. Coba lagi sebentar.');
  }
};
