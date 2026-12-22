/** login.js — dipakai halaman Masuk dan Daftar. */
const form = document.getElementById('auth-form');
const status = document.getElementById('login-status');
const btn = form.querySelector('button[type=submit]');
const label = btn.textContent;
const isRegister = !!form.elements.confirm;

document.querySelectorAll('.pw-toggle').forEach((t) => t.addEventListener('click', () => {
  const input = t.previousElementSibling;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  t.textContent = show ? 'Sembunyi' : 'Lihat';
  t.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
}));

/* kembali ke halaman yang tadi dituju (hanya alamat di dalam situs ini) */
const next = new URLSearchParams(location.search).get('next') || '';
const safeNext = /^\/pages\/[\w-]+(\.html)?$/.test(next) ? next : '';

/* datang dari halaman Daftar: beri tahu akun sudah jadi */
if (!isRegister && new URLSearchParams(location.search).get('daftar') === 'berhasil') {
  status.textContent = 'Akun berhasil dibuat. Silakan masuk.';
  status.classList.add('ok');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (Object.values(data).some((v) => !String(v).trim())) { status.textContent = 'Semua kolom wajib diisi.'; return; }
  if (isRegister && data.password.length < 8) { status.textContent = 'Kata sandi minimal 8 karakter.'; return; }
  if (isRegister && data.password !== data.confirm) { status.textContent = 'Kedua kata sandi belum sama.'; return; }
  delete data.confirm;

  btn.disabled = true; btn.textContent = 'Memeriksa…'; status.textContent = ''; status.classList.remove('ok');
  try {
    const res = await fetch(isRegister ? '/api/register' : '/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) { location.replace(out.redirect === '/' && safeNext ? safeNext : out.redirect || '/'); return; }
    status.textContent = out.message || 'Belum berhasil. Coba lagi.';
  } catch {
    status.textContent = 'Tidak dapat terhubung ke server. Periksa koneksi Anda.';
  }
  btn.disabled = false; btn.textContent = label;
});
