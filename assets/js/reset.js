/** reset.js — halaman Lupa sandi dan Buat sandi baru. */
const form = document.getElementById('reset-form');
const status = document.getElementById('login-status');
const btn = form.querySelector('button[type=submit]');
const label = btn.textContent;
const isReset = !!form.elements.confirm;
const token = location.hash.slice(1);

const say = (text, ok) => { status.textContent = text; status.classList.toggle('ok', !!ok); };
if (isReset && !token) { say('Tautan tidak lengkap. Buka lagi dari email.'); btn.disabled = true; }

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (Object.values(data).some((v) => !String(v).trim())) return say('Semua kolom wajib diisi.');
  if (isReset && data.password.length < 8) return say('Kata sandi minimal 8 karakter.');
  if (isReset && data.password !== data.confirm) return say('Kedua kata sandi belum sama.');

  btn.disabled = true; btn.textContent = 'Memproses…'; say('');
  let done = false;
  try {
    const res = await fetch(isReset ? '/api/reset' : '/api/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(isReset ? { token, password: data.password } : { email: data.email }),
    });
    const out = await res.json().catch(() => ({}));
    done = res.ok && out.ok;
    say(out.message || 'Belum berhasil. Coba lagi.', done);
  } catch {
    say('Tidak dapat terhubung ke server. Periksa koneksi Anda.');
  }
  btn.textContent = label;
  btn.disabled = done; // sudah berhasil: tidak perlu dikirim dua kali
});
