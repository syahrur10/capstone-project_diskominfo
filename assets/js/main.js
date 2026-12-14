/** main.js — menu mobile, renderer data, galeri, form email. */
import { applyTexts } from './texts.js';
import { renderChrome } from './components.js';
import { SITE, STATS, BERITA, PENGUMUMAN, LOMBA, GALERI, KURIKULUM, SLIDER, loadLive, EDIT } from './data/content.js';
import { icon } from './icons.js';
import { art } from './chars.js';
import * as fx from './effects.js';

await loadLive(); // ambil perubahan dari Panel Admin (jika ada)
renderChrome();
const $ = (s, el = document) => el.querySelector(s);
const fmt = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* alamat gambar: URL penuh (hasil unggah admin) dipakai apa adanya; nama file biasa diarahkan ke folder bawaan */
const imgUrl = (f, dir = 'galeri') => (/^(https?:)?\/\//.test(f) || String(f).startsWith('/') ? f : `/assets/images/${dir}/${f}`);
const imgTag = (f, alt) => `<img src="${esc(imgUrl(f))}" alt="${esc(alt)}" loading="lazy" data-opt onerror="this.remove()">`;
/* gambar opsional: jika berkas belum ada, hapus <img> agar placeholder di belakangnya yang tampil */
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && e.target.hasAttribute('data-opt')) e.target.remove(); }, true);

document.querySelectorAll('img[data-opt]').forEach((i) => { if (i.complete && !i.naturalWidth) i.remove(); });

/* Menu mobile + submenu */
const toggle = $('.nav-toggle'), menu = $('.nav-menu');
toggle.addEventListener('click', () => { const o = menu.classList.toggle('open'); toggle.classList.toggle('open', o); toggle.setAttribute('aria-expanded', o); });
document.querySelectorAll('.has-sub').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); a.parentElement.classList.toggle('sub-open'); }));

/* Renderer: [data-render="..."] diisi dari content.js */
/* penanda untuk mode edit admin (tidak ada di tampilan pengunjung) */
const ek = (k, i) => (EDIT ? ` data-ek="${k}" data-ei="${i}"` : '');
const card = (c, i, k) => `<article class="card"${ek(k, i)}><div class="media card-media"><span class="ph">${icon(c.icon || 'image', 38)}</span>${c.img ? imgTag(c.img, c.title) : ''}</div>
  <div class="card-body"><div class="card-meta"><span class="tag">${esc(c.tag)}</span>${c.date ? `<span class="date">${fmt(c.date)}</span>` : ''}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div></article>`;
const renderers = {
  stats: () => STATS.map((s, i) => `<div class="stat"${ek('STATS', i)}>${typeof s.n === 'number' ? `<strong data-count="${s.n}" data-suffix="${esc(s.s)}">0</strong>` : `<strong>${esc(s.n)}</strong>`}<span>${esc(s.l)}</span></div>`).join(''),
  berita: () => BERITA.map((c, i) => card(c, i, 'BERITA')).join(''),
  lomba: () => LOMBA.map((c, i) => card(c, i, 'LOMBA')).join(''),
  kurikulum: () => KURIKULUM.map((r, i) => `<tr${ek('KURIKULUM', i)}><td>${esc(r.m)}</td><td>${esc(r.k)}</td></tr>`).join(''),
  strip: () => GALERI.slice(0, 5).map((g, i) => `<div class="media"${ek('GALERI', i)}><span class="ph">${icon('image', 34)}</span>${imgTag(g.img, g.title)}</div>`).join(''),
  pengumuman: (el) => {
    const list = PENGUMUMAN.slice(0, Number(el.dataset.limit) || 99);
    if (!list.length) return '<p class="empty">Belum ada pengumuman.</p>';
    return list.map((p, i) => { const d = new Date(p.date);
      return `<div class="notice"${ek('PENGUMUMAN', i)}><div class="notice-date"><b>${d.getDate()}</b><small>${d.toLocaleDateString('id-ID', { month: 'short' })}</small></div><div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></div>`; }).join('');
  },
};
document.querySelectorAll('[data-render]').forEach((el) => { const r = renderers[el.dataset.render]; if (r) el.innerHTML = r(el); });
document.querySelectorAll('[data-icon]').forEach((el) => { el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon, +el.dataset.size || 24)); });
document.querySelectorAll('[data-art]').forEach((el) => { el.innerHTML = art(el.dataset.art, +el.dataset.size || 64); });
document.querySelectorAll('[data-site]').forEach((el) => { el.textContent = SITE[el.dataset.site]; if (el.dataset.siteHref) el.href = el.dataset.siteHref + SITE[el.dataset.site]; });
/* Foto yang bisa diganti dari Panel Admin: <div class="media photo" data-photo="kepsek|gedung"> */
document.querySelectorAll('.media.photo[data-photo]').forEach((box) => {
  const u = SITE[box.dataset.photo === 'kepsek' ? 'fotoKepsek' : 'fotoGedung'];
  if (!u) return;
  box.querySelector('img')?.remove();
  box.insertAdjacentHTML('beforeend', `<img src="${esc(imgUrl(u))}" alt="${box.dataset.photo === 'kepsek' ? 'Kepala sekolah' : 'Gedung sekolah'}" loading="lazy" data-opt>`);
});

/* Slider beranda: slide default + flyer event dari SLIDER (content.js) */
const hero = $('#hero-slides');
if (hero) {
  const today = new Date().toISOString().slice(0, 10);
  const isLive = (x) => x.aktif !== false && (!x.mulai || today >= x.mulai) && (!x.selesai || today <= x.selesai);
  const flyers = SLIDER.map((x, i) => ({ ...x, i })).filter((x) => x.type === 'flyer' && (EDIT || isLive(x))); // mode edit: tampilkan semua agar bisa diubah
  const def = SLIDER.find((x) => x.type === 'default');
  if (EDIT && def) { const d = hero.querySelector('.slide-default'); d.dataset.ek = 'SLIDER'; d.dataset.ei = SLIDER.indexOf(def); }
  if (def && def.img) hero.querySelector('.slide-default .hero-bg').style.backgroundImage = `url('${imgUrl(def.img, 'slider')}')`;
  flyers.forEach((f) => {
    const src = imgUrl(f.img, 'slider');
    const pic = `<img class="flyer-img" src="${src}" alt="${esc(f.alt || 'Flyer kegiatan sekolah')}">`;
    hero.insertAdjacentHTML('beforeend', `<div class="slide slide-flyer"${ek('SLIDER', f.i)}${EDIT && !isLive(f) ? ' data-off="1"' : ''} style="--bg:url('${src}')"><div class="flyer-blur"></div>${f.href ? `<a href="${esc(f.href)}">${pic}</a>` : pic}</div>`);
  });
  const slides = [...hero.querySelectorAll('.slide')];
  const sec = $('#hero'), dots = $('.hs-dots'), prev = $('.hs-prev'), next = $('.hs-next');
  let cur = 0, timer;
  const show = (i) => { cur = (i + slides.length) % slides.length;
    slides.forEach((s, n) => { s.classList.toggle('active', n === cur); s.setAttribute('aria-hidden', n !== cur); });
    dots.querySelectorAll('button').forEach((d, n) => d.setAttribute('aria-selected', n === cur)); };
  const play = () => { clearInterval(timer); if (slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show(cur + 1), 6000); };
  if (slides.length > 1) {
    dots.innerHTML = slides.map((_, n) => `<button type="button" role="tab" aria-label="Slide ${n + 1}"></button>`).join('');
    [dots, prev, next].forEach((el) => (el.hidden = false));
    dots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show([...dots.children].indexOf(b)); play(); } });
    prev.addEventListener('click', () => { show(cur - 1); play(); });
    next.addEventListener('click', () => { show(cur + 1); play(); });
    sec.addEventListener('mouseenter', () => clearInterval(timer)); sec.addEventListener('mouseleave', play);
    let x0 = null;
    sec.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    sec.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { show(cur + (dx < 0 ? 1 : -1)); play(); } });
    document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : play()));
  }
  show(0); play();
}

/* Galeri: filter + lightbox */
const gal = $('#gallery');
if (gal) {
  const draw = (cat) => { gal.innerHTML = GALERI.map((g, i) => (cat === 'Semua' || g.cat === cat) ?
      `<figure class="media"${ek('GALERI', i)} data-src="${esc(imgUrl(g.img))}" data-cap="${esc(g.title)}"><span class="ph">${icon('image', 38)}</span>${imgTag(g.img, g.title)}<figcaption>${esc(g.title)}</figcaption></figure>` : '').join(''); };
  const cats = ['Semua', ...new Set(GALERI.map((g) => g.cat))];
  $('#filters').innerHTML = cats.map((c, i) => `<button class="chip ${i ? '' : 'active'}">${esc(c)}</button>`).join('');
  $('#filters').addEventListener('click', (e) => { if (!e.target.classList.contains('chip')) return;
    document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active')); e.target.classList.add('active'); draw(e.target.textContent); });
  const lb = $('#lightbox');
  gal.addEventListener('click', (e) => { const f = e.target.closest('figure'); if (!f || !f.querySelector('img')) return;
    $('#lightbox img').src = f.dataset.src; $('#lightbox p').textContent = f.dataset.cap; lb.classList.add('open'); });
  lb.addEventListener('click', () => lb.classList.remove('open'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open'); });
  draw('Semua');
}

/* Form kontak/pengaduan -> Email (FormSubmit, tanpa backend) */
const form = $('#email-form');
if (form) {
  const btn = form.querySelector('button[type=submit]');
  const status = $('#form-status');
  const setStatus = (msg, type) => { status.textContent = msg; status.className = 'form-status ' + type; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return; // honeypot anti-spam
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Mengirim…'; setStatus('', '');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SITE.email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[${d.jenis}] ${d.nama} — Website ${SITE.name}`,
          _template: 'table',
          _captcha: 'false',
          Jenis: d.jenis, Nama: d.nama, 'No. HP': d.hp || '-', Pesan: d.pesan,
        }),
      });
      const out = await res.json();
      if (!res.ok || out.success === 'false' || out.success === false) throw new Error(out.message || 'gagal');
      form.reset();
      setStatus('✅ Terima kasih! Pesan Anda sudah terkirim ke email sekolah.', 'ok');
    } catch (err) {
      /* Cadangan: buka aplikasi email bawaan perangkat */
      const body = `Jenis: ${d.jenis}\nNama: ${d.nama}\nNo. HP: ${d.hp || '-'}\n\n${d.pesan}`;
      setStatus('Pengiriman otomatis gagal, membuka aplikasi email Anda…', 'err');
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`[${d.jenis}] ${d.nama} — ${SITE.name}`)}&body=${encodeURIComponent(body)}`;
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
}

fx.observe();

applyTexts(); // tulisan tetap yang diubah admin

/* Mode edit admin (?edit=1): halaman yang sama, ditambah alat edit di tempat */
if (EDIT) import('./admin-edit.js');
