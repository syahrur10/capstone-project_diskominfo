/**
 * admin-edit.js — mode edit di tempat. Dimuat main.js hanya jika alamat memakai ?edit=1.
 * Halaman tampil PERSIS seperti yang dilihat pengunjung; admin tinggal mengarahkan kursor ke bagian
 * yang ingin diubah, lalu Edit / Hapus / Geser, atau klik "+ Tambah" untuk menambah penggantinya.
 * Keamanan: berkas ini publik, tetapi semua simpan/unggah diperiksa server (cookie sesi admin) lewat /api/admin-content.
 */
import '../css/admin-edit.css';
import { textEls, listEls, cardGroups, cardKey, readCards, keyOf, listKey, norm } from './texts.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const imgSrc = (v, folder) => (!v ? '' : /^(https?:)?\/\//.test(v) || v.startsWith('/') ? v : `/assets/images/${folder || 'galeri'}/${v}`);
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); ks.reduce((a, k) => (a[k] = a[k] || {}), o)[last] = v; };

let state = null;
let mode = null;

/* ---------- Definisi bagian (kolom isian tiap jenis data) ---------- */
const KATEGORI = ['Akademik', 'Libur', 'Kegiatan Sekolah'];
const SECTIONS = {
  SLIDER: { key: 'SLIDER', label: 'Slider Beranda', noun: 'slide / flyer', folder: 'slider',
    fields: [
      { n: 'img', l: 'Gambar / flyer', t: 'image', req: true },
      { n: 'alt', l: 'Keterangan gambar (singkat)', t: 'text' },
      { n: 'href', l: 'Tautan saat flyer diklik (boleh kosong)', t: 'url', ph: '/pages/pengumuman.html' },
      { n: 'aktif', l: 'Tampilkan di slider', t: 'check' },
      { n: 'mulai', l: 'Tampil mulai tanggal (boleh kosong)', t: 'date' },
      { n: 'selesai', l: 'Tampil sampai tanggal (boleh kosong)', t: 'date' },
    ],
    make: () => ({ type: 'flyer' }),
    title: (it) => it.alt || (it.type === 'default' ? 'Slide utama (latar sekolah)' : 'Flyer'),
    sub: (it) => (it.type === 'default' ? 'Slide utama' : 'Flyer'),
    noDelete: (it) => it.type === 'default' },
  SITE: { key: 'SITE', label: 'Info sekolah', fields: [
    { n: 'kepsek', l: 'Nama kepala sekolah', t: 'text' },
    { n: 'fotoKepsek', l: 'Foto di bagian Sambutan (Beranda)', t: 'image', folder: 'situs' },
    { n: 'fotoGedung', l: 'Foto di halaman Profil', t: 'image', folder: 'situs' },
    { n: 'address', l: 'Alamat', t: 'textarea' },
    { n: 'email', l: 'Email sekolah', t: 'text' },
    { n: 'phone', l: 'Telepon', t: 'text' },
    { n: 'social.facebook', l: 'Link Facebook', t: 'url' }, { n: 'social.instagram', l: 'Link Instagram', t: 'url' },
    { n: 'social.youtube', l: 'Link YouTube', t: 'url' }, { n: 'social.twitter', l: 'Link X (Twitter)', t: 'url' },
  ] },
  GALERI: { key: 'GALERI', label: 'Galeri Foto', noun: 'foto', folder: 'galeri', addTop: true, bulk: true,
    fields: [
      { n: 'img', l: 'Foto', t: 'image', req: true },
      { n: 'title', l: 'Judul foto', t: 'text', req: true },
      { n: 'cat', l: 'Kategori (mis. Kegiatan, Prestasi, Pembelajaran)', t: 'text', req: true, list: 'ed-cats' },
    ],
    make: () => ({ cat: 'Kegiatan' }), title: (it) => it.title, sub: (it) => it.cat },
  BERITA: { key: 'BERITA', label: 'Berita', noun: 'berita', folder: 'berita', addTop: true,
    fields: [
      { n: 'title', l: 'Judul', t: 'text', req: true }, { n: 'tag', l: 'Label (mis. Kegiatan, Prestasi)', t: 'text', req: true },
      { n: 'date', l: 'Tanggal', t: 'date' }, { n: 'img', l: 'Foto (boleh kosong)', t: 'image' },
      { n: 'text', l: 'Isi singkat', t: 'textarea', req: true },
    ],
    make: () => ({ date: today(), icon: 'image', tag: 'Kegiatan' }), title: (it) => it.title, sub: (it) => `${it.tag || ''} · ${it.date || ''}` },
  PENGUMUMAN: { key: 'PENGUMUMAN', label: 'Pengumuman', noun: 'pengumuman', addTop: true,
    fields: [
      { n: 'title', l: 'Judul', t: 'text', req: true }, { n: 'date', l: 'Tanggal', t: 'date', req: true },
      { n: 'kategori', l: 'Jenis (menentukan warna di kalender)', t: 'select', opts: [['akademik', 'Akademik'], ['libur', 'Libur'], ['kegiatan', 'Kegiatan Sekolah']] },
      { n: 'text', l: 'Isi pengumuman', t: 'textarea', req: true },
    ],
    make: () => ({ date: today(), kategori: 'kegiatan' }), title: (it) => it.title, sub: (it) => it.date },
  LOMBA: { key: 'LOMBA', label: 'Lomba & Prestasi', noun: 'lomba', folder: 'berita', addTop: true,
    fields: [
      { n: 'title', l: 'Nama lomba / prestasi', t: 'text', req: true }, { n: 'tag', l: 'Bidang (Akademik, Seni, Olahraga, ...)', t: 'text', req: true },
      { n: 'img', l: 'Foto (boleh kosong)', t: 'image' }, { n: 'text', l: 'Keterangan', t: 'textarea', req: true },
    ],
    make: () => ({ icon: 'trophy', tag: 'Akademik' }), title: (it) => it.title, sub: (it) => it.tag },
  STATS: { key: 'STATS', label: 'Statistik', noun: 'angka',
    fields: [
      { n: 'n', l: 'Nilai (angka atau huruf)', t: 'text', req: true }, { n: 's', l: 'Akhiran (mis. + , boleh kosong)', t: 'text' },
      { n: 'l', l: 'Keterangan (mis. Peserta Didik)', t: 'text', req: true },
    ],
    make: () => ({}), title: (it) => `${it.n}${it.s || ''}`, sub: (it) => it.l },
  KURIKULUM: { key: 'KURIKULUM', label: 'Mata Pelajaran', noun: 'mata pelajaran',
    fields: [{ n: 'm', l: 'Mata pelajaran', t: 'text', req: true }, { n: 'k', l: 'Jenjang kelas (mis. Kelas 1–6)', t: 'text', req: true }],
    make: () => ({}), title: (it) => it.m, sub: (it) => it.k },
  TAUTAN: { key: 'TAUTAN', label: 'Menu Tautan', noun: 'tautan',
    fields: [{ n: 'label', l: 'Nama tautan', t: 'text', req: true }, { n: 'href', l: 'Alamat (https://...)', t: 'url', req: true }],
    make: () => ({}), title: (it) => it.label, sub: (it) => it.href },
};

/* ---------- Util ---------- */
let toastTimer;
function toast(msg, type = '') {
  const t = $('#ed-toast'); t.textContent = msg; t.className = `show ${type}`;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.className = ''), 3400);
}
async function api(url, opt = {}) {
  const res = await fetch(url, { ...opt, headers: { ...(opt.json ? { 'Content-Type': 'application/json' } : {}), ...opt.headers }, body: opt.json ? JSON.stringify(opt.json) : opt.body });
  if (res.status === 401) { location.href = '/pages/login.html'; throw new Error('Sesi berakhir, silakan masuk lagi.'); }
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.ok === false) throw new Error(out.message || 'Terjadi kesalahan.');
  return out;
}
/** Simpan satu bagian, lalu muat ulang halaman agar tampil persis seperti yang dilihat pengunjung. */
async function save(key, value, msg = 'Tersimpan. Website sudah diperbarui.') {
  const out = await api('/api/admin-content', { method: 'PUT', json: { key, value } });
  state[key] = out.value;
  try { sessionStorage.setItem('ed-scroll', String(scrollY)); sessionStorage.setItem('ed-toast', msg); } catch { /* abaikan */ }
  location.reload();
}
/** Perkecil foto di browser (maks 1800px, JPEG) agar ringan, lalu unggah. */
async function upload(file, folder) {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error('Pilih file foto berformat JPG, PNG, atau WebP.');
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  let blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
  if (blob.size > 3.8e6) blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.65));
  const out = await api(`/api/upload?folder=${encodeURIComponent(folder || 'situs')}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: blob });
  return out.url;
}

/* ---------- Form ---------- */
function fieldHtml(f, val, sec) {
  const name = esc(f.n), label = esc(f.l);
  if (f.t === 'textarea') return `<label>${label}<textarea name="${name}" rows="4">${esc(val)}</textarea></label>`;
  if (f.t === 'check') return `<label class="chk"><input type="checkbox" name="${name}" ${val === false ? '' : 'checked'}> ${label}</label>`;
  if (f.t === 'select') return `<label>${label}<select name="${name}">${f.opts.map(([v, t]) => `<option value="${v}" ${v === (val || f.opts[0][0]) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  if (f.t === 'image') {
    const folder = f.folder || sec.folder || 'situs';
    return `<div class="imgf" data-folder="${esc(folder)}"><span class="lbl">${label}</span>
      <div class="imgprev">${val ? `<img src="${esc(imgSrc(val, folder))}" alt="" onerror="this.replaceWith('Foto belum tersedia')">` : 'Belum ada foto'}</div>
      <input type="hidden" name="${name}" value="${esc(val)}">
      <div class="row"><label class="btn btn-line sm" style="display:inline-flex">Pilih foto<input type="file" accept="image/*" hidden></label>
      <button type="button" class="btn btn-danger sm rm">Hapus foto</button></div><small class="st"></small></div>`;
  }
  return `<label>${label}<input type="text" name="${name}" value="${esc(val)}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} ${f.list ? `list="${f.list}"` : ''} ${f.req ? 'required' : ''}></label>`;
}
function bindImages(form) {
  form.querySelectorAll('.imgf').forEach((box) => {
    const hidden = $('input[type=hidden]', box), st = $('.st', box), prev = $('.imgprev', box), folder = box.dataset.folder;
    const show = (v) => { prev.innerHTML = v ? `<img src="${esc(imgSrc(v, folder))}" alt="" onerror="this.replaceWith('Foto belum tersedia')">` : 'Belum ada foto'; };
    $('input[type=file]', box).addEventListener('change', async (e) => {
      const file = e.target.files[0]; if (!file) return;
      st.textContent = 'Mengunggah foto…';
      try { hidden.value = await upload(file, folder); show(hidden.value); st.textContent = 'Foto siap. Jangan lupa klik Simpan.'; }
      catch (err) { st.textContent = ''; toast(err.message, 'err'); }
      e.target.value = '';
    });
    $('.rm', box).addEventListener('click', () => { hidden.value = ''; show(''); st.textContent = ''; });
  });
}
function readForm(form, fields, base, nested) {
  const out = base;
  for (const f of fields) {
    const el = form.elements[f.n]; if (!el) continue;
    if (f.t === 'check') { if (el.checked) delete out[f.n]; else out[f.n] = false; }
    else if (nested) setPath(out, f.n, el.value.trim());
    else out[f.n] = el.value.trim();
  }
  return out;
}

/* ---------- Dialog ---------- */
const dlgEl = () => $('#ed-dlg'), formEl = () => $('#ed-form');
function setForm(html) { const f = formEl(); f.onsubmit = null; f.onclick = null; f.innerHTML = html; return f; }

/** Tambah / edit satu item. `back` dipanggil saat Batal (mis. kembali ke daftar tautan). */
function openForm(sec, index, back) {
  const items = state[sec.key] || [];
  const isNew = index === null;
  const item = isNew ? sec.make() : { ...items[index] };
  const dlg = dlgEl();
  const cats = sec.key === 'GALERI' ? `<datalist id="ed-cats">${[...new Set(items.map((i) => i.cat))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>` : '';
  const form = setForm(`<h2>${isNew ? 'Tambah' : 'Edit'} ${esc(sec.noun)}</h2><div class="fields">${sec.fields.map((f) => fieldHtml(f, item[f.n], sec)).join('')}</div>${cats}
    <div class="dlg-actions"><button type="button" class="btn btn-line" id="ed-cancel">Batal</button><button type="submit" class="btn btn-gold">Simpan</button></div>`);
  bindImages(form);
  $('#ed-cancel').onclick = () => { dlg.close(); if (back) back(); };
  form.onsubmit = async (e) => {
    e.preventDefault();
    for (const f of sec.fields) if (f.req && f.t === 'image' && !form.elements[f.n].value) { toast('Foto wajib dipilih.', 'err'); return; }
    const b = $('button[type=submit]', form); b.disabled = true;
    const next = [...items]; const obj = readForm(form, sec.fields, item);
    if (isNew) (sec.addTop ? next.unshift(obj) : next.push(obj)); else next[index] = obj;
    try { await save(sec.key, next); } catch (err) { toast(err.message, 'err'); b.disabled = false; }
  };
  if (!dlg.open) dlg.showModal();
}
/** Form untuk data situs (nama kepsek, alamat, foto, dll.). `fields` = kolom yang ditampilkan. */
function openSiteForm(title, fields) {
  const dlg = dlgEl(), sec = SECTIONS.SITE;
  const form = setForm(`<h2>${esc(title)}</h2><div class="fields">${fields.map((f) => fieldHtml(f, getPath(state.SITE || {}, f.n), sec)).join('')}</div>
    <div class="dlg-actions"><button type="button" class="btn btn-line" id="ed-cancel">Batal</button><button type="submit" class="btn btn-gold">Simpan</button></div>`);
  bindImages(form);
  $('#ed-cancel').onclick = () => dlg.close();
  form.onsubmit = async (e) => {
    e.preventDefault(); const b = $('button[type=submit]', form); b.disabled = true;
    try { await save('SITE', readForm(form, fields, JSON.parse(JSON.stringify(state.SITE || {})), true)); } catch (err) { toast(err.message, 'err'); b.disabled = false; }
  };
  dlg.showModal();
}
function openBulk() {
  const dlg = dlgEl();
  const cats = [...new Set((state.GALERI || []).map((i) => i.cat))];
  const form = setForm(`<h2>Unggah banyak foto</h2><div class="fields">
    <label>Kategori untuk semua foto<input type="text" name="cat" value="${esc(cats[0] || 'Kegiatan')}" list="ed-cats2" required><datalist id="ed-cats2">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></label>
    <label>Pilih foto (boleh banyak, maks 20)<input type="file" name="files" accept="image/*" multiple required></label><small class="st" id="ed-bulk-st"></small></div>
    <div class="dlg-actions"><button type="button" class="btn btn-line" id="ed-cancel">Batal</button><button type="submit" class="btn btn-gold">Unggah</button></div>`);
  $('#ed-cancel').onclick = () => dlg.close();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const files = [...form.elements.files.files].slice(0, 20), cat = form.elements.cat.value.trim() || 'Kegiatan';
    const b = $('button[type=submit]', form), st = $('#ed-bulk-st'); b.disabled = true;
    const added = [];
    try {
      for (let i = 0; i < files.length; i++) {
        st.textContent = `Mengunggah ${i + 1} dari ${files.length}…`;
        const url = await upload(files[i], 'galeri');
        added.push({ cat, title: files[i].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 100), img: url });
      }
      await save('GALERI', [...added, ...(state.GALERI || [])], `${added.length} foto ditambahkan ke galeri. Klik Edit pada foto untuk mengubah judulnya.`);
    } catch (err) {
      if (added.length) { try { await save('GALERI', [...added, ...(state.GALERI || [])]); return; } catch { /* lanjut */ } }
      toast(err.message, 'err'); dlg.close();
    }
  };
  dlg.showModal();
}
/** Daftar yang tidak punya tempat di halaman (mis. Menu Tautan di dropdown header). */
function openManager(sec) {
  const dlg = dlgEl(), items = state[sec.key] || [];
  const form = setForm(`<h2>${esc(sec.label)}</h2><div>${items.length ? items.map((it, i) => `<div class="ed-row-line" data-i="${i}"><div><b>${esc(sec.title(it))}</b><small>${esc(sec.sub(it) || '')}</small></div>${toolsHtml(sec, it, i)}</div>`).join('') : '<p class="st">Belum ada data.</p>'}</div>
    <div class="dlg-actions"><button type="button" class="btn btn-line" data-m="close">Tutup</button><button type="button" class="btn btn-gold" data-m="new">+ Tambah ${esc(sec.noun)}</button></div>`);
  form.onclick = async (e) => {
    const m = e.target.closest('[data-m]');
    if (m) { if (m.dataset.m === 'close') dlg.close(); else openForm(sec, null, () => openManager(sec)); return; }
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const i = Number(b.closest('[data-i]').dataset.i);
    if (b.dataset.a === 'edit') return openForm(sec, i, () => openManager(sec));
    await act(sec, i, b.dataset.a);
  };
  if (!dlg.open) dlg.showModal();
}

/* ---------- Aksi pada item ---------- */
async function act(sec, i, a) {
  const items = [...(state[sec.key] || [])];
  if (a === 'edit') return openForm(sec, i);
  if (a === 'del') { if (!confirm(`Hapus "${sec.title(items[i])}"? Tindakan ini tidak bisa dibatalkan.`)) return; items.splice(i, 1); }
  if (a === 'up' || a === 'down') { const j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= items.length) { toast(a === 'up' ? 'Sudah paling awal.' : 'Sudah paling akhir.'); return; } [items[i], items[j]] = [items[j], items[i]]; }
  try { await save(sec.key, items); } catch (err) { toast(err.message, 'err'); }
}
const toolsHtml = (sec, it, i) => `<div class="ed-tools" data-i="${i}"><button type="button" data-a="up" title="Geser ke depan">▲</button><button type="button" data-a="down" title="Geser ke belakang">▼</button><button type="button" data-a="edit">Edit</button>${sec.noDelete && sec.noDelete(it) ? '' : '<button type="button" data-a="del" class="ed-del">Hapus</button>'}</div>`;

/* ---------- Edit tulisan langsung di halaman ---------- */
let queue = Promise.resolve();
/** Simpan tanpa memuat ulang halaman (dipakai untuk tulisan, agar bisa mengetik beruntun). */
function saveQuiet(key, value, msg = 'Tersimpan.') {
  queue = queue.then(async () => {
    try { const out = await api('/api/admin-content', { method: 'PUT', json: { key, value } }); state[key] = out.value; toast(msg, 'ok'); }
    catch (err) { toast(err.message, 'err'); }
  });
  return queue;
}
const liText = (li) => { const c = li.cloneNode(true); c.querySelectorAll('.ed-tools').forEach((n) => n.remove()); return norm(c.textContent); };
const textOf = (el) => (el.tagName === 'LI' ? liText(el) : norm(el.textContent));
function setText(el, t) {
  if (el.tagName !== 'LI') { el.textContent = t; return; }
  [...el.childNodes].forEach((n) => { if (!(n.nodeType === 1 && n.classList.contains('ed-tools'))) n.remove(); });
  el.prepend(document.createTextNode(t));
}
/** Ketik langsung di tempat: Enter / klik di luar = simpan, Esc = batal. */
function startEdit(el, { onCommit, onCancel, selectAll = false }) {
  if (el.isContentEditable) return;
  const before = textOf(el);
  el.setAttribute('contenteditable', 'plaintext-only');
  if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
  el.focus();
  const r = document.createRange(); r.selectNodeContents(el); if (!selectAll) r.collapse(false);
  const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  let cancelled = false;
  const onKey = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    else if (e.key === 'Escape') { e.preventDefault(); cancelled = true; el.blur(); }
  };
  el.addEventListener('keydown', onKey);
  el.addEventListener('blur', () => {
    el.removeEventListener('keydown', onKey); el.removeAttribute('contenteditable');
    const val = textOf(el);
    if (cancelled) { setText(el, before); if (onCancel) onCancel(); return; }
    if (val === before && !selectAll) return;
    onCommit(val);
  }, { once: true });
}
function commitText(el, val) {
  const orig = el.dataset.orig, k = keyOf(orig), T = { ...(state.TEKS || {}) };
  if (!val || val === orig) { delete T[k]; setText(el, orig); } else T[k] = val;
  state.TEKS = T; saveQuiet('TEKS', T, 'Tulisan tersimpan.');
}
function saveList(ul) {
  const arr = [...ul.querySelectorAll(':scope > li')].map(liText).filter(Boolean);
  const k = listKey(Number(ul.dataset.li)), T = { ...(state.TEKS || {}) };
  if (JSON.stringify(arr) === ul.dataset.orig) delete T[k]; else T[k] = arr;
  state.TEKS = T; saveQuiet('TEKS', T, 'Daftar tersimpan.');
}
function editLi(li, ul, isNew) {
  startEdit(li, {
    selectAll: isNew,
    onCommit: (val) => { if (!val) li.remove(); saveList(ul); },
    onCancel: () => { if (isNew) li.remove(); },
  });
}
/* ---------- Kartu statis (ikon + judul + keterangan): tambah / edit / hapus / geser ---------- */
const ICONS = [['book', 'Buku'], ['leaf', 'Daun / lingkungan'], ['trophy', 'Piala'], ['target', 'Target'], ['flag', 'Bendera'], ['school', 'Sekolah'], ['library', 'Perpustakaan'], ['ball', 'Bola / olahraga'], ['music', 'Musik'], ['flask', 'Sains'], ['calendar', 'Kalender'], ['users', 'Orang'], ['shield', 'Perisai'], ['brain', 'Otak'], ['check', 'Centang'], ['pin', 'Lokasi']];
async function saveCards(g, arr) {
  const T = { ...(state.TEKS || {}) }, k = cardKey(Number(g.dataset.ci));
  if (JSON.stringify(arr) === g.dataset.orig) delete T[k]; else T[k] = arr;
  state.TEKS = T;
  try { await save('TEKS', T, 'Kartu tersimpan.'); } catch (err) { toast(err.message, 'err'); }
}
function openCardForm(g, index) {
  const cards = readCards(g), isNew = index === null, dlg = dlgEl();
  const c = isNew ? { i: ICONS[0][0], t: '', p: '' } : cards[index];
  const form = setForm(`<h2>${isNew ? 'Tambah' : 'Edit'} kartu</h2><div class="fields">
    <label>Ikon<select name="i">${ICONS.map(([v, t]) => `<option value="${v}" ${v === c.i ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label>Judul kartu<input type="text" name="t" value="${esc(c.t)}" required></label>
    <label>Keterangan<textarea name="p" rows="4" required>${esc(c.p)}</textarea></label></div>
    <div class="dlg-actions"><button type="button" class="btn btn-line" id="ed-cancel">Batal</button><button type="submit" class="btn btn-gold">Simpan</button></div>`);
  $('#ed-cancel').onclick = () => dlg.close();
  form.onsubmit = (e) => {
    e.preventDefault();
    const obj = { i: form.elements.i.value, t: form.elements.t.value.trim(), p: form.elements.p.value.trim() };
    const next = [...cards]; if (isNew) next.push(obj); else next[index] = obj;
    $('button[type=submit]', form).disabled = true; saveCards(g, next);
  };
  dlg.showModal();
}
function decorateCards() {
  cardGroups().forEach((g) => {
    [...g.children].forEach((card, i) => {
      if (card.classList.contains('ed-done')) return;
      card.classList.add('ed-done', 'ed-item');
      card.insertAdjacentHTML('beforeend', toolsHtml({ noDelete: null }, {}, i));
      $('.ed-tools', card).addEventListener('click', (e) => {
        e.stopPropagation(); e.preventDefault();
        const b = e.target.closest('button[data-a]'); if (!b) return;
        const a = b.dataset.a, cards = readCards(g);
        if (a === 'edit') return openCardForm(g, i);
        if (a === 'del') { if (!confirm(`Hapus kartu "${cards[i].t}"?`)) return; cards.splice(i, 1); }
        else { const j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= cards.length) { toast(a === 'up' ? 'Sudah paling awal.' : 'Sudah paling akhir.'); return; } [cards[i], cards[j]] = [cards[j], cards[i]]; }
        saveCards(g, cards);
      });
    });
    if (!g.dataset.edAdd) {
      g.dataset.edAdd = '1';
      const bar = document.createElement('div'); bar.className = 'ed-add';
      bar.innerHTML = '<button type="button" class="btn">+ Tambah kartu</button>';
      bar.addEventListener('click', () => openCardForm(g, null));
      g.after(bar);
    }
  });
}
function decorateTexts() {
  decorateCards();
  textEls(true).forEach((el) => {
    if (el.classList.contains('ed-text')) return;
    el.classList.add('ed-text');
    el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); startEdit(el, { onCommit: (v) => commitText(el, v) }); });
  });
  // data situs yang tampil di halaman (nama kepala sekolah, alamat, telepon, email): disimpan ke Info sekolah
  document.querySelectorAll('main [data-site]:not(.ed-text)').forEach((el) => {
    const f = el.dataset.site; if (!['kepsek', 'address', 'phone', 'email'].includes(f)) return;
    el.classList.add('ed-text');
    el.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      startEdit(el, { onCommit: (v) => { if (v) save('SITE', { [f]: v }).catch((err) => toast(err.message, 'err')); } });
    });
  });
  listEls().forEach((ul) => {
    ul.querySelectorAll(':scope > li:not(.ed-li)').forEach((li) => {
      li.classList.add('ed-li', 'ed-text', 'ed-item');
      const t = document.createElement('div'); t.className = 'ed-tools'; t.innerHTML = '<button type="button" class="ed-del">Hapus</button>';
      t.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); li.remove(); saveList(ul); });
      li.append(t);
      li.addEventListener('click', (e) => { if (e.target.closest('.ed-tools')) return; e.preventDefault(); editLi(li, ul, false); });
    });
    if (!ul.dataset.edAdd) {
      ul.dataset.edAdd = '1';
      const d = document.createElement('div'); d.className = 'ed-inline';
      d.innerHTML = '<button type="button">+ Tambah poin</button>';
      d.addEventListener('click', () => {
        const li = document.createElement('li'); li.textContent = 'Poin baru'; ul.append(li);
        decorateTexts(); editLi(li, ul, true);
      });
      ul.after(d);
    }
  });
}

/* ---------- Menempelkan alat ke halaman asli ---------- */
const ADDS = [ // [pemilih, kunci data] — tombol "+ Tambah" dipasang tepat di bawah daftar yang tampil
  ['[data-render="berita"]', 'BERITA'], ['[data-render="lomba"]', 'LOMBA'], ['[data-render="kurikulum"]', 'KURIKULUM'],
  ['[data-render="pengumuman"]', 'PENGUMUMAN'], ['[data-render="strip"]', 'GALERI'], ['[data-render="stats"]', 'STATS'],
  ['#gallery', 'GALERI'], ['#daftar-agenda', 'PENGUMUMAN'],
];
const PHOTOS = { kepsek: ['fotoKepsek', 'Foto kepala sekolah'], gedung: ['fotoGedung', 'Foto gedung sekolah'] };

function decorate() {
  decorateTexts();
  document.querySelectorAll('[data-ek]:not(.ed-done)').forEach((el) => {
    const sec = SECTIONS[el.dataset.ek], i = Number(el.dataset.ei), it = (state[el.dataset.ek] || [])[i];
    if (!sec || !it) return;
    el.classList.add('ed-done', 'ed-item');
    const wrap = document.createElement('div'); wrap.innerHTML = toolsHtml(sec, it, i);
    const tools = wrap.firstChild;
    tools.addEventListener('click', (e) => {
      e.stopPropagation(); e.preventDefault();
      const b = e.target.closest('button[data-a]'); if (b) act(sec, i, b.dataset.a);
    });
    if (el.tagName === 'TR') { // baris tabel: kolom "Aksi" tambahan
      const td = document.createElement('td'); td.className = 'ed-act'; td.append(tools); el.append(td);
      const hr = el.closest('table')?.querySelector('thead tr');
      if (hr && !hr.querySelector('.ed-act')) hr.insertAdjacentHTML('beforeend', '<th class="ed-act">Aksi</th>');
    } else el.append(tools);
  });

  for (const [sel, key] of ADDS) {
    const box = $(sel); if (!box || box.dataset.edAdd) continue;
    box.dataset.edAdd = '1';
    const sec = SECTIONS[key];
    const bar = document.createElement('div'); bar.className = 'ed-add';
    bar.innerHTML = `<button type="button" class="btn" data-n="add">+ Tambah ${esc(sec.noun)}</button>${sec.bulk ? '<button type="button" class="btn" data-n="bulk">Unggah banyak foto</button>' : ''}`;
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (b) (b.dataset.n === 'bulk' ? openBulk() : openForm(sec, null)); });
    (box.closest('.table-wrap') || box).after(bar);
  }

  const hero = $('#hero');
  if (hero && !$('.ed-hero-add', hero)) {
    const bar = document.createElement('div'); bar.className = 'ed-hero-add';
    bar.innerHTML = '<button type="button" class="btn">+ Tambah flyer / slide</button>';
    bar.addEventListener('click', () => openForm(SECTIONS.SLIDER, null));
    hero.append(bar);
  }

  document.querySelectorAll('.media.photo[data-photo]:not(.ed-done)').forEach((box) => {
    const [field, label] = PHOTOS[box.dataset.photo] || [];
    if (!field) return;
    box.classList.add('ed-done', 'ed-item');
    const t = document.createElement('div'); t.className = 'ed-tools ed-photo-tools';
    t.innerHTML = '<button type="button">Ganti foto</button>';
    t.addEventListener('click', (e) => { e.stopPropagation(); openSiteForm(label, [{ n: field, l: label, t: 'image', folder: 'situs' }]); });
    box.append(t);
  });
  document.querySelectorAll('.signature:not(.ed-done), .contact-list:not(.ed-done)').forEach((el) => {
    el.classList.add('ed-done');
    const d = document.createElement('div'); d.className = 'ed-inline';
    d.innerHTML = '<button type="button">Edit nama, alamat &amp; kontak sekolah</button>';
    d.addEventListener('click', () => openSiteForm('Info sekolah', SECTIONS.SITE.fields.filter((f) => !/^foto/.test(f.n))));
    el.after(d);
  });

  // tautan internal tetap dalam mode edit; tombol "Login" di topbar menjadi "Keluar"
  document.querySelectorAll('a[href^="/"]:not([data-ed-link])').forEach((a) => {
    a.dataset.edLink = '1';
    const h = a.getAttribute('href');
    if (/^\/(api|admin|uploads)/.test(h) || a.target === '_blank') return;
    if (h.includes('login.html')) { a.textContent = 'Keluar'; a.addEventListener('click', (e) => { e.preventDefault(); logout(); }); return; }
    const u = new URL(h, location.origin); u.searchParams.set('edit', '1'); a.setAttribute('href', u.pathname + u.search + u.hash);
  });
}
async function logout() { try { await fetch('/api/logout', { method: 'POST' }); } catch { /* abaikan */ } location.href = '/pages/login.html'; }

function buildUi() {
  document.body.classList.add('ed-on');
  const plain = new URL(location.href); plain.searchParams.delete('edit');
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="ed-dlg"><form id="ed-form" class="form" method="dialog"></form></dialog>
    <div id="ed-toast" role="status" aria-live="polite"></div>
    <div id="ed-bar" role="region" aria-label="Mode edit">
      <b>Mode edit</b><span class="hint">Klik tulisan mana pun untuk mengubahnya (Enter = simpan, Esc = batal). Tombol Edit / Hapus ada di tiap kartu dan foto.</span>
      ${mode === null ? '<span class="warn">Penyimpanan belum aktif: perubahan belum bisa disimpan</span>' : ''}
      <button type="button" class="btn btn-gold" data-b="site">Info sekolah</button>
      <button type="button" class="btn btn-gold" data-b="tautan">Menu Tautan</button>
      <a class="btn btn-gold" href="/pages/daftar-user.html">Daftar User</a>
      <a class="btn btn-line" href="${esc(plain.pathname + plain.search + plain.hash)}">Lihat sebagai pengunjung</a>
      <button type="button" class="btn btn-line" data-b="out">Keluar</button>
    </div>`);
  $('#ed-bar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    if (b.dataset.b === 'site') openSiteForm('Info sekolah', SECTIONS.SITE.fields);
    else if (b.dataset.b === 'tautan') openManager(SECTIONS.TAUTAN);
    else logout();
  });
}

(async () => {
  try { const out = await api('/api/admin-content', { cache: 'no-store' }); state = out.effective; state.TEKS ||= {}; mode = out.mode; }
  catch { return; } // belum login -> api() sudah mengarahkan ke halaman login
  buildUi(); decorate();
  let queued = false;
  new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; decorate(); }); }).observe(document.body, { childList: true, subtree: true });
  try {
    const y = Number(sessionStorage.getItem('ed-scroll')), msg = sessionStorage.getItem('ed-toast');
    sessionStorage.removeItem('ed-scroll'); sessionStorage.removeItem('ed-toast');
    if (y) { scrollTo(0, y); setTimeout(() => scrollTo(0, y), 250); }
    if (msg) toast(msg, 'ok');
  } catch { /* abaikan */ }
})();
