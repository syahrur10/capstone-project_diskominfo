/** login.js — kirim kredensial ke /api/login, lalu masuk ke dasbor admin. */
const form = document.getElementById('login-form');
const status = document.getElementById('login-status');
const btn = form.querySelector('button[type=submit]');
const pwInput = form.elements.password;

document.querySelector('.pw-toggle').addEventListener('click', (e) => {
  const show = pwInput.type === 'password';
  pwInput.type = show ? 'text' : 'password';
  e.currentTarget.textContent = show ? 'Sembunyi' : 'Lihat';
  e.currentTarget.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = form.elements.email.value.trim();
  const password = pwInput.value;
  if (!email || !password) { status.textContent = 'Email dan kata sandi wajib diisi.'; return; }

  btn.disabled = true; btn.textContent = 'Memeriksa…'; status.textContent = '';
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) { location.replace(out.redirect || '/admin'); return; }
    status.textContent = out.message || 'Login gagal. Coba lagi.';
  } catch {
    status.textContent = 'Tidak dapat terhubung ke server. Periksa koneksi Anda.';
  }
  pwInput.value = '';
  btn.disabled = false; btn.textContent = 'Masuk';
});
