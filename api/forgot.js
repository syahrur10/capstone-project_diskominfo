/** POST /api/forgot — body { email }. Mengirim tautan atur ulang sandi. */
const auth = require('./_lib/auth');
const store = require('./_lib/store');
const mail = require('./_lib/mail');

/* Alamat situs diambil dari pengaturan server, bukan dari header kiriman pengunjung (mencegah tautan palsu). */
function siteUrl(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return process.env.NODE_ENV !== 'production' ? 'http://' + req.headers.host : null;
}

module.exports = async function handler(req, res) {
  const reply = (status, message) => auth.sendJson(res, status, { ok: status < 400, message });
  if (req.method !== 'POST') return reply(405, 'Metode tidak diizinkan.');
  if (!auth.sameOrigin(req)) return reply(403, 'Permintaan ditolak.');
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return reply(415, 'Permintaan tidak valid.');
  const base = siteUrl(req);
  if (!auth.secret() || !store.mode() || !base || (!mail.configured() && process.env.NODE_ENV === 'production')) {
    return reply(503, 'Fitur lupa sandi belum diaktifkan. Hubungi pengelola website.');
  }

  const email = String((await auth.readBody(req)).email || '').trim().toLowerCase();
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, 'Format email belum benar.');
  if (auth.tooManyResets(req, email)) return reply(429, 'Terlalu sering meminta. Coba lagi 15 menit lagi.');

  try {
    const box = await store.getUser(auth.userId(email));
    if (box) {
      const account = auth.unseal(box);
      await mail.sendResetMail(email, account.name, `${base}/pages/reset-sandi.html#${auth.createResetToken(email, account.hash)}`);
    }
  } catch (e) {
    console.error('forgot:', e);
  }
  // jawaban selalu sama, agar tidak bisa dipakai mengecek email siapa yang terdaftar
  return reply(200, 'Kalau email itu terdaftar, tautannya sudah dikirim. Cek kotak masuk atau folder spam.');
};
