/**
 * GET /admin — dasbor admin. Dilayani dari server hanya jika cookie sesi valid;
 * jika tidak, diarahkan ke halaman login. HTML-nya mandiri (CSS/JS inline).
 */
const auth = require('./_lib/auth');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(session) {
  const exp = new Date(session.exp * 1000).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
  return `<!DOCTYPE html>
<html lang="id"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Dasbor Admin | SDN Bandarharjo 02 Semarang</title>
<link rel="icon" type="image/png" href="/favicon.png">
<style>
:root{--navy:#12306b;--navy-deep:#0a1b3f;--blue:#1b4a9c;--gold:#f2b01e;--ink:#17203a;--muted:#566078;--line:#e3e8f1;--paper:#f4f6fa}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Manrope,system-ui,-apple-system,'Segoe UI',sans-serif;background:var(--paper);color:var(--ink);line-height:1.6}
header{background:#fff;border-bottom:1px solid var(--line)}
.bar{width:min(100% - 2rem,1100px);margin-inline:auto;display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:68px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:.7rem;font-weight:800;color:var(--navy)}
.brand img{height:42px;width:auto}.brand small{display:block;font-size:.72rem;font-weight:700;color:var(--muted);letter-spacing:.06em}
button,.btn{font:inherit;font-weight:700;border-radius:8px;padding:.6rem 1.2rem;border:2px solid var(--navy);background:var(--navy);color:#fff;cursor:pointer;text-decoration:none;display:inline-block}
button:hover,.btn:hover{background:var(--blue);border-color:var(--blue)}
.btn.ghost{background:#fff;color:var(--navy)}.btn.ghost:hover{background:var(--paper);color:var(--navy);border-color:var(--navy)}
main{width:min(100% - 2rem,1100px);margin:2rem auto 3rem}
h1{font-size:1.7rem;color:var(--navy);margin-bottom:.3rem}
.sub{color:var(--muted);margin-bottom:1.6rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:1.2rem 1.3rem;box-shadow:0 1px 2px rgba(10,27,63,.05)}
.card h2{font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:.4rem}
.card p{font-weight:700;color:var(--navy);word-break:break-all}
.card a{color:var(--blue);font-weight:700;display:block;padding:.15rem 0}
.note{margin-top:1.4rem;background:#fff9eb;border:1px solid #f2dfa8;border-radius:12px;padding:1rem 1.3rem;color:#5b4a14}
code{background:#eef2fa;border-radius:4px;padding:.05rem .35rem;font-size:.9em}
</style></head>
<body>
<header><div class="bar">
  <div class="brand"><img src="/assets/images/logo-sdn-bandarharjo-02.png" alt=""><span>Panel Admin<small>SDN BANDARHARJO 02</small></span></div>
  <div><a class="btn ghost" href="/">Lihat website</a> <button id="logout" type="button">Keluar</button></div>
</div></header>
<main>
  <h1>Selamat datang, Admin</h1>
  <p class="sub">Anda masuk sebagai administrator website.</p>
  <div class="grid">
    <div class="card"><h2>Akun</h2><p>${esc(session.sub)}</p></div>
    <div class="card"><h2>Sesi berakhir</h2><p>${esc(exp)} WIB</p></div>
    <div class="card"><h2>Pintasan halaman</h2>
      <a href="/pages/pengumuman.html">Pengumuman</a><a href="/pages/galeri.html">Galeri</a><a href="/pages/lomba.html">Lomba</a><a href="/pages/kontak.html">Kontak</a>
    </div>
  </div>
  <div class="note">Isi website (berita, pengumuman, galeri, dll.) saat ini dikelola lewat berkas <code>assets/js/data/content.js</code>. Halaman ini siap dikembangkan menjadi pengelola konten.</div>
</main>
<script>
document.getElementById('logout').addEventListener('click', async function () {
  this.disabled = true;
  try { await fetch('/api/logout', { method: 'POST' }); } catch (e) {}
  location.href = '/pages/login.html';
});
</script>
</body></html>`;
}

module.exports = function handler(req, res) {
  const session = auth.readSession(req);
  if (!session) {
    res.statusCode = 302;
    res.setHeader('Location', '/pages/login.html');
    res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(page(session));
};
