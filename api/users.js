/** Khusus admin. GET: daftar user (tanpa sandi). DELETE body { email }: hapus akun. */
const auth = require('./_lib/auth');
const store = require('./_lib/store');

module.exports = async function handler(req, res) {
  const reply = (status, data) => auth.sendJson(res, status, { ok: status < 400, ...data });
  if (!auth.requireAdmin(req, res)) return;
  if (!store.mode()) return reply(503, { message: store.NOT_READY });
  try {
    if (req.method === 'GET') {
      const ids = await store.listUserIds();
      const users = [];
      for (let i = 0; i < ids.length; i += 20) {
        await Promise.all(ids.slice(i, i + 20).map(async (id) => {
          try {
            const { name, email, createdAt } = auth.unseal(await store.getUser(id));
            users.push({ name, email, createdAt }); // hash sandi sengaja tidak dikirim
          } catch (e) { console.error('users:', id, e.message); }
        }));
      }
      users.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return reply(200, { users });
    }
    if (req.method === 'DELETE') {
      if (!auth.sameOrigin(req)) return reply(403, { message: 'Permintaan ditolak.' });
      const email = String((await auth.readBody(req)).email || '').trim().toLowerCase();
      if (!email) return reply(400, { message: 'Email wajib diisi.' });
      await store.deleteUser(auth.userId(email));
      return reply(200, { message: 'Akun dihapus.' });
    }
    return reply(405, { message: 'Metode tidak diizinkan.' });
  } catch (e) {
    console.error('users:', e);
    return reply(500, { message: 'Gagal memproses data akun.' });
  }
};
