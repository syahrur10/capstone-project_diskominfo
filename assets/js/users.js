/** users.js — halaman Daftar User (admin). */
const $ = (id) => document.getElementById(id);
let users = [];

async function api(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(res.status === 401 ? 'Halaman ini khusus admin. Silakan login sebagai admin.' : out.message || 'Gagal.');
  return out;
}

function button(text, run) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = text;
  b.onclick = async () => {
    b.disabled = true;
    try { await run(); } catch (e) { $('info').textContent = e.message; }
    b.disabled = false;
  };
  return b;
}

function render() {
  const q = $('cari').value.toLowerCase();
  const shown = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q));
  $('info').textContent = `${shown.length} dari ${users.length} user`;
  $('isi').replaceChildren(...shown.map((u) => {
    const tr = document.createElement('tr');
    [u.name, u.email, new Date(u.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })]
      .forEach((v) => { tr.insertCell().textContent = v; });
    const aksi = tr.insertCell();
    aksi.append(
      button('Kirim tautan sandi', async () => { $('info').textContent = (await api('/api/forgot', 'POST', { email: u.email })).message; }),
      button('Hapus', async () => {
        if (!confirm(`Hapus akun ${u.email}?`)) return;
        await api('/api/users', 'DELETE', { email: u.email });
        users = users.filter((x) => x !== u);
        render();
      }),
    );
    aksi.lastChild.className = 'hapus';
    return tr;
  }));
}

$('cari').addEventListener('input', render);
api('/api/users').then((out) => { users = out.users; render(); }).catch((e) => { $('info').textContent = e.message; });
