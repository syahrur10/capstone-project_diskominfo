/* app.js — panel admin: edit isi website (slider, foto, galeri, berita, dll). Tanpa framework. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const imgSrc = (v, folder) => (!v ? '' : /^(https?:)?\/\//.test(v) || v.startsWith('/') ? v : `/assets/images/${folder || 'galeri'}/${v}`);
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setPath = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); ks.reduce((a, k) => (a[k] = a[k] || {}), o)[last] = v; };

  let state = null, mode = null, current = location.hash.slice(1) || 'slider', icon = () => '', catFilter = 'Semua';
  const fmt = (d) => (d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

  /* ---------- Definisi bagian ---------- */
  const SECTIONS = [
    { id: 'slider', key: 'SLIDER', label: 'Slider Beranda', noun: 'slide', folder: 'slider',
      desc: 'Gambar yang berganti-ganti di bagian paling atas Beranda. Tambah flyer kegiatan (Hari Batik, Pramuka, dll.), atur urutan dengan panah, atau sembunyikan sementara. Isi tanggal "mulai/selesai" agar flyer tampil otomatis pada waktunya.',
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
      sub: (it) => (it.type === 'default' ? 'Slide utama · tidak bisa dihapus' : 'Flyer') + (it.aktif === false ? ' · disembunyikan' : ''),
      noDelete: (it) => it.type === 'default' },
    { id: 'sekolah', key: 'SITE', kind: 'form', label: 'Kepala Sekolah & Info',
      desc: 'Foto dan nama kepala sekolah di bagian Sambutan, foto gedung di halaman Profil, serta alamat dan kontak sekolah.',
      fields: [
        { n: 'kepsek', l: 'Nama kepala sekolah', t: 'text' },
        { n: 'fotoKepsek', l: 'Foto di bagian Sambutan (Beranda)', t: 'image', folder: 'situs' },
        { n: 'fotoGedung', l: 'Foto di halaman Profil', t: 'image', folder: 'situs' },
        { n: 'address', l: 'Alamat', t: 'textarea' },
        { n: 'email', l: 'Email sekolah', t: 'text' },
        { n: 'phone', l: 'Telepon', t: 'text' },
        { n: 'social.facebook', l: 'Link Facebook', t: 'url' }, { n: 'social.instagram', l: 'Link Instagram', t: 'url' },
        { n: 'social.youtube', l: 'Link YouTube', t: 'url' }, { n: 'social.twitter', l: 'Link X (Twitter)', t: 'url' },
      ] },
    { id: 'galeri', key: 'GALERI', label: 'Galeri Foto', noun: 'foto', folder: 'galeri', addTop: true, bulk: true,
      desc: 'Foto kegiatan sekolah. Pakai "Unggah banyak foto" untuk menambah beberapa foto sekaligus, lalu ubah judulnya lewat tombol Edit.',
      fields: [
        { n: 'img', l: 'Foto', t: 'image', req: true },
        { n: 'title', l: 'Judul foto', t: 'text', req: true },
        { n: 'cat', l: 'Kategori (mis. Kegiatan, Prestasi, Pembelajaran)', t: 'text', req: true, list: 'cats' },
      ],
      make: () => ({ cat: 'Kegiatan' }), title: (it) => it.title, sub: (it) => it.cat },
    { id: 'berita', key: 'BERITA', label: 'Berita', noun: 'berita', folder: 'berita', addTop: true,
      desc: 'Kabar dari sekolah yang tampil di Beranda.',
      fields: [
        { n: 'title', l: 'Judul', t: 'text', req: true }, { n: 'tag', l: 'Label (mis. Kegiatan, Prestasi)', t: 'text', req: true },
        { n: 'date', l: 'Tanggal', t: 'date' }, { n: 'img', l: 'Foto (boleh kosong)', t: 'image' },
        { n: 'text', l: 'Isi singkat', t: 'textarea', req: true },
      ],
      make: () => ({ date: today(), icon: 'image', tag: 'Kegiatan' }), title: (it) => it.title, sub: (it) => `${it.tag || ''} · ${it.date || ''}` },
    { id: 'pengumuman', key: 'PENGUMUMAN', label: 'Pengumuman', noun: 'pengumuman', addTop: true,
      desc: 'Pengumuman resmi sekolah. Tampil di Beranda dan halaman Pengumuman.',
      fields: [
        { n: 'title', l: 'Judul', t: 'text', req: true }, { n: 'date', l: 'Tanggal', t: 'date', req: true },
        { n: 'text', l: 'Isi pengumuman', t: 'textarea', req: true },
      ],
      make: () => ({ date: today() }), title: (it) => it.title, sub: (it) => it.date },
    { id: 'lomba', key: 'LOMBA', label: 'Lomba & Prestasi', noun: 'lomba', folder: 'berita', addTop: true,
      desc: 'Info lomba dan prestasi siswa di halaman Lomba.',
      fields: [
        { n: 'title', l: 'Nama lomba / prestasi', t: 'text', req: true }, { n: 'tag', l: 'Bidang (Akademik, Seni, Olahraga, ...)', t: 'text', req: true },
        { n: 'img', l: 'Foto (boleh kosong)', t: 'image' }, { n: 'text', l: 'Keterangan', t: 'textarea', req: true },
      ],
      make: () => ({ icon: 'trophy', tag: 'Akademik' }), title: (it) => it.title, sub: (it) => it.tag },
    { id: 'statistik', key: 'STATS', label: 'Statistik Beranda', noun: 'angka',
      desc: 'Angka ringkas di Beranda (jumlah siswa, guru, dll.). "Nilai" boleh angka (akan berhitung naik) atau huruf (mis. A).',
      fields: [
        { n: 'n', l: 'Nilai (angka atau huruf)', t: 'text', req: true }, { n: 's', l: 'Akhiran (mis. + , boleh kosong)', t: 'text' },
        { n: 'l', l: 'Keterangan (mis. Peserta Didik)', t: 'text', req: true },
      ],
      make: () => ({}), title: (it) => `${it.n}${it.s || ''}`, sub: (it) => it.l },
    { id: 'kurikulum', key: 'KURIKULUM', label: 'Mata Pelajaran', noun: 'mata pelajaran',
      desc: 'Daftar mata pelajaran di halaman Akademik.',
      fields: [{ n: 'm', l: 'Mata pelajaran', t: 'text', req: true }, { n: 'k', l: 'Kelas (mis. Kelas 1–6)', t: 'text', req: true }],
      make: () => ({}), title: (it) => it.m, sub: (it) => it.k },
    { id: 'tautan', key: 'TAUTAN', label: 'Menu Tautan', noun: 'tautan',
      desc: 'Daftar tautan di menu "Tautan" pada bagian atas website.',
      fields: [{ n: 'label', l: 'Nama tautan', t: 'text', req: true }, { n: 'href', l: 'Alamat (https://...)', t: 'url', req: true }],
      make: () => ({}), title: (it) => it.label, sub: (it) => it.href },
  ];

  /* ---------- Util ---------- */
  let toastTimer;
  function toast(msg, type = '') {
    const t = $('#toast'); t.textContent = msg; t.className = `show ${type}`;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.className = ''), 3200);
  }
  async function api(url, opt = {}) {
    const res = await fetch(url, { ...opt, headers: { ...(opt.json ? { 'Content-Type': 'application/json' } : {}), ...opt.headers }, body: opt.json ? JSON.stringify(opt.json) : opt.body });
    if (res.status === 401) { location.href = '/pages/login.html'; throw new Error('Sesi berakhir'); }
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.ok === false) throw new Error(out.message || 'Terjadi kesalahan.');
    return out;
  }
  async function save(key, value) {
    const out = await api('/api/admin-content', { method: 'PUT', json: { key, value } });
    state[key] = out.value;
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
    if (f.t === 'image') {
      const folder = f.folder || sec.folder || 'situs';
      return `<div class="imgf" data-folder="${esc(folder)}" data-sec="${esc(folder)}"><span class="lbl">${label}</span>
        <div class="imgprev">${val ? `<img src="${esc(imgSrc(val, sec.folder))}" alt="" onerror="this.replaceWith('Foto belum tersedia')">` : 'Belum ada foto'}</div>
        <input type="hidden" name="${name}" value="${esc(val)}">
        <div class="row"><label class="btn btn-line sm" style="display:inline-flex">Pilih foto<input type="file" accept="image/*" hidden></label>
        <button type="button" class="btn btn-danger sm rm">Hapus foto</button></div><small class="st"></small></div>`;
    }
    const type = f.t === 'date' ? 'date' : f.t === 'url' ? 'text' : 'text';
    return `<label>${label}<input type="${type}" name="${name}" value="${esc(val)}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} ${f.list ? `list="${f.list}"` : ''} ${f.req ? 'required' : ''}></label>`;
  }
  function bindImages(form, sec) {
    form.querySelectorAll('.imgf').forEach((box) => {
      const hidden = $('input[type=hidden]', box), st = $('.st', box), prev = $('.imgprev', box);
      const show = (v) => { prev.innerHTML = v ? `<img src="${esc(imgSrc(v, sec.folder))}" alt="" onerror="this.replaceWith('Foto belum tersedia')">` : 'Belum ada foto'; };
      $('input[type=file]', box).addEventListener('change', async (e) => {
        const file = e.target.files[0]; if (!file) return;
        st.textContent = 'Mengunggah foto…';
        try { hidden.value = await upload(file, box.dataset.folder); show(hidden.value); st.textContent = 'Foto siap. Jangan lupa klik Simpan.'; }
        catch (err) { st.textContent = ''; toast(err.message, 'err'); }
        e.target.value = '';
      });
      $('.rm', box).addEventListener('click', () => { hidden.value = ''; show(''); st.textContent = ''; });
    });
  }
  function readForm(form, sec, base) {
    const out = base;
    for (const f of sec.fields) {
      const el = form.elements[f.n]; if (!el) continue;
      if (f.t === 'check') { if (el.checked) delete out[f.n]; else out[f.n] = false; }
      else if (sec.kind === 'form') setPath(out, f.n, el.value.trim());
      else out[f.n] = el.value.trim();
    }
    return out;
  }

  /* ---------- Tampilan (markup sama persis dengan website) ---------- */
  const NAVLABEL = { slider: 'Slider', sekolah: 'Info Sekolah', galeri: 'Galeri', berita: 'Berita', pengumuman: 'Pengumuman', lomba: 'Lomba', statistik: 'Statistik', kurikulum: 'Pelajaran', tautan: 'Tautan' };
  function renderNav() {
    $('#nav').innerHTML = SECTIONS.map((s) => `<li class="nav-item"><button type="button" data-id="${s.id}" class="nav-link ${s.id === current ? 'active' : ''}">${esc(NAVLABEL[s.id] || s.label)}</button></li>`).join('');
  }
  function renderFooter() {
    const S = state.SITE || {};
    $('#site-footer').innerHTML = `<div class="container footer-grid">
      <div class="footer-brand"><img src="/assets/images/logo-sdn-bandarharjo-02.png" alt=""><h4>${esc(S.name)}</h4><p>${esc(S.address)}</p></div>
      <div><h4>Menu admin</h4><ul class="footer-links">${SECTIONS.map((x) => `<li><a href="#${x.id}" data-nav="${x.id}">${esc(x.label)}</a></li>`).join('')}</ul></div>
      <div><h4>Bantuan</h4><ul class="footer-links"><li>${icon('mail', 16)}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li><li>${icon('phone', 16)}<a href="tel:${esc(S.phone)}">${esc(S.phone)}</a></li><li>${icon('arrow', 16)}<a href="/" target="_blank" rel="noopener">Lihat website</a></li></ul></div>
    </div>
    <div class="copyright">© ${new Date().getFullYear()} ${esc(S.name)}, ${esc(S.city)}. Panel Admin.</div>`;
  }
  function banner() {
    if (mode === null) return `<div class="banner err"><b>Penyimpanan belum aktif.</b> Perubahan belum bisa disimpan. Di Vercel: Storage → Create → Blob (pilih <b>Public</b>) → hubungkan ke proyek ini, lalu Redeploy.</div>`;
    if (mode === 'local') return `<div class="banner info">Mode lokal (komputer sendiri): data disimpan di folder <code>.data</code>.</div>`;
    return '';
  }
  const tools = (i, sec, it) => `<div class="tools" data-i="${i}"><button class="btn btn-line sm" data-act="up" title="Naik" type="button">▲</button><button class="btn btn-line sm" data-act="down" title="Turun" type="button">▼</button>`
    + `<button class="btn btn-line sm" data-act="edit" type="button">Edit</button>${sec.noDelete && sec.noDelete(it) ? '' : '<button class="btn btn-danger sm" data-act="del" type="button">Hapus</button>'}</div>`;
  const ph = (n = 38) => `<span class="ph">${icon('image', n)}</span>`;
  const pic = (v, alt, folder) => (v ? `<img src="${esc(imgSrc(v, folder))}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">` : '');

  const VIEWS = {
    SLIDER: (items, sec) => `<div class="grid grid-3">${items.map((it, i) => `<article class="card ${it.aktif === false ? 'off' : ''}"><div class="media card-media flyer">${ph()}${pic(it.img, it.alt, sec.folder)}</div>
      <div class="card-body"><div class="card-meta"><span class="tag">${it.type === 'default' ? 'Slide utama' : 'Flyer'}</span>${it.mulai || it.selesai ? `<span class="date">${esc(fmt(it.mulai) || '…')} – ${esc(fmt(it.selesai) || '…')}</span>` : ''}</div><h3>${esc(sec.title(it))}</h3><p>${esc(sec.sub(it))}</p></div>${tools(i, sec, it)}</article>`).join('')}</div>`,
    CARDS: (items, sec) => `<div class="grid grid-3">${items.map((c, i) => `<article class="card"><div class="media card-media">${ph()}${pic(c.img, c.title, sec.folder)}</div>
      <div class="card-body"><div class="card-meta"><span class="tag">${esc(c.tag)}</span>${c.date ? `<span class="date">${esc(fmt(c.date))}</span>` : ''}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>${tools(i, sec, c)}</article>`).join('')}</div>`,
    PENGUMUMAN: (items, sec) => items.map((p, i) => { const d = new Date(p.date);
      return `<div class="notice"><div class="notice-date"><b>${isNaN(d) ? '–' : d.getDate()}</b><small>${isNaN(d) ? '' : d.toLocaleDateString('id-ID', { month: 'short' })}</small></div><div class="notice-main"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${tools(i, sec, p)}</div></div>`; }).join(''),
    GALERI: (items, sec) => {
      const cats = ['Semua', ...new Set(items.map((g) => g.cat))];
      if (!cats.includes(catFilter)) catFilter = 'Semua';
      return `<div class="filters">${cats.map((c) => `<button type="button" class="chip ${c === catFilter ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <div class="gallery">${items.map((g, i) => (catFilter === 'Semua' || g.cat === catFilter) ? `<figure class="media">${ph()}${pic(g.img, g.title, sec.folder)}<figcaption>${esc(g.title)}</figcaption>${tools(i, sec, g)}</figure>` : '').join('')}</div>`;
    },
    STATS: (items, sec) => `<div class="stats adm-stats">${items.map((s, i) => `<div class="stat"><strong>${esc(s.n)}${esc(s.s || '')}</strong><span>${esc(s.l)}</span>${tools(i, sec, s)}</div>`).join('')}</div>`,
    TABLE: (items, sec, heads, cells) => `<div class="table-wrap"><table><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}<th>Aksi</th></tr></thead>
      <tbody>${items.map((it, i) => `<tr>${cells(it).map((c) => `<td>${esc(c)}</td>`).join('')}<td class="act">${tools(i, sec, it)}</td></tr>`).join('')}</tbody></table></div>`,
  };
  function list(sec, items) {
    if (sec.key === 'SLIDER') return VIEWS.SLIDER(items, sec);
    if (sec.key === 'BERITA' || sec.key === 'LOMBA') return VIEWS.CARDS(items, sec);
    if (sec.key === 'PENGUMUMAN') return VIEWS.PENGUMUMAN(items, sec);
    if (sec.key === 'GALERI') return VIEWS.GALERI(items, sec);
    if (sec.key === 'STATS') return VIEWS.STATS(items, sec);
    if (sec.key === 'KURIKULUM') return VIEWS.TABLE(items, sec, ['Mata Pelajaran', 'Kelas'], (x) => [x.m, x.k]);
    return VIEWS.TABLE(items, sec, ['Nama tautan', 'Alamat'], (x) => [x.label, x.href]);
  }
  function render() {
    renderNav(); renderFooter();
    const sec = SECTIONS.find((s) => s.id === current) || SECTIONS[0];
    const hero = `<section class="page-hero"><div class="hero-bg"></div><div class="hero-overlay"></div><div class="container">
      <div class="crumbs"><a href="/" target="_blank" rel="noopener">Beranda</a> / Panel Admin / ${esc(sec.label)}</div><h1>${esc(sec.label)}</h1><p>${esc(sec.desc)}</p></div></section>`;
    const body = sec.kind === 'form' ? formBody(sec) : listBody(sec);
    $('#main').innerHTML = `${hero}<section class="section"><div class="container">${banner()}${body}</div></section>`;
    if (sec.kind === 'form') bindSiteForm(sec);
  }
  function listBody(sec) {
    const items = state[sec.key] || [];
    const cats = sec.key === 'GALERI' ? `<datalist id="cats">${[...new Set(items.map((i) => i.cat))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>` : '';
    return `${cats}<div class="adm-bar"><button class="btn btn-gold" data-act="add" type="button">+ Tambah ${esc(sec.noun)}</button>${sec.bulk ? '<button class="btn btn-navy" data-act="bulk" type="button">Unggah banyak foto</button>' : ''}</div>
      ${items.length ? list(sec, items) : `<p class="empty">Belum ada data. Klik "+ Tambah ${esc(sec.noun)}".</p>`}`;
  }
  function formBody(sec) {
    const data = state[sec.key] || {};
    return `<form class="form adm-form" id="site-form"><div class="fields">${sec.fields.map((f) => fieldHtml(f, getPath(data, f.n), sec)).join('')}</div>
      <div class="row"><button class="btn btn-gold" type="submit">Simpan perubahan</button></div></form>`;
  }
  function bindSiteForm(sec) {
    const data = state[sec.key] || {};
    const form = $('#site-form'); bindImages(form, sec);
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); const b = $('button[type=submit]', form); b.disabled = true;
      try { await save(sec.key, readForm(form, sec, JSON.parse(JSON.stringify(data)))); toast('Tersimpan. Website sudah diperbarui.', 'ok'); render(); }
      catch (err) { toast(err.message, 'err'); b.disabled = false; }
    });
  }

  /* ---------- Dialog tambah/edit ---------- */
  function openForm(sec, index) {
    const items = state[sec.key] || [];
    const isNew = index === null;
    const item = isNew ? sec.make() : { ...items[index] };
    const dlg = $('#dlg'), form = $('#dlg-form');
    form.innerHTML = `<h2>${isNew ? 'Tambah' : 'Edit'} ${esc(sec.noun)}</h2><div class="fields">${sec.fields.map((f) => fieldHtml(f, item[f.n], sec)).join('')}</div>
      <div class="dlg-actions"><button type="button" class="btn btn-line" id="cancel">Batal</button><button type="submit" class="btn btn-gold">Simpan</button></div>`;
    bindImages(form, sec);
    $('#cancel').onclick = () => dlg.close();
    form.onsubmit = async (e) => {
      e.preventDefault();
      const sec2 = sec; const b = $('button[type=submit]', form);
      for (const f of sec2.fields) if (f.req && f.t === 'image' && !form.elements[f.n].value) { toast('Foto wajib dipilih.', 'err'); return; }
      b.disabled = true;
      const next = [...items]; const obj = readForm(form, sec2, item);
      if (isNew) (sec2.addTop ? next.unshift(obj) : next.push(obj)); else next[index] = obj;
      try { await save(sec2.key, next); dlg.close(); toast('Tersimpan. Website sudah diperbarui.', 'ok'); render(); }
      catch (err) { toast(err.message, 'err'); b.disabled = false; }
    };
    dlg.showModal();
  }
  function openBulk(sec) {
    const dlg = $('#dlg'), form = $('#dlg-form');
    const cats = [...new Set((state.GALERI || []).map((i) => i.cat))];
    form.innerHTML = `<h2>Unggah banyak foto</h2><div class="fields">
      <label>Kategori untuk semua foto<input type="text" name="cat" value="${esc(cats[0] || 'Kegiatan')}" list="cats2" required><datalist id="cats2">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label>Pilih foto (boleh banyak, maks 20)<input type="file" name="files" accept="image/*" multiple required></label><small class="st" id="bulk-st"></small></div>
      <div class="dlg-actions"><button type="button" class="btn btn-line" id="cancel">Batal</button><button type="submit" class="btn btn-gold">Unggah</button></div>`;
    $('#cancel').onclick = () => dlg.close();
    form.onsubmit = async (e) => {
      e.preventDefault();
      const files = [...form.elements.files.files].slice(0, 20), cat = form.elements.cat.value.trim() || 'Kegiatan';
      const b = $('button[type=submit]', form), st = $('#bulk-st'); b.disabled = true;
      const added = [];
      try {
        for (let i = 0; i < files.length; i++) {
          st.textContent = `Mengunggah ${i + 1} dari ${files.length}…`;
          const url = await upload(files[i], 'galeri');
          added.push({ cat, title: files[i].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 100), img: url });
        }
        await save('GALERI', [...added, ...(state.GALERI || [])]);
        dlg.close(); toast(`${added.length} foto ditambahkan ke galeri.`, 'ok'); render();
      } catch (err) {
        if (added.length) { try { await save('GALERI', [...added, ...(state.GALERI || [])]); render(); } catch {} }
        toast(err.message + (added.length ? ` (${added.length} foto sudah tersimpan)` : ''), 'err'); dlg.close();
      }
    };
    dlg.showModal();
  }

  /* ---------- Aksi ---------- */
  const go = (id) => { current = id; catFilter = 'Semua'; history.replaceState(null, '', `#${id}`); $('.nav-menu').classList.remove('open'); $('.nav-toggle').classList.remove('open'); render(); scrollTo({ top: 0 }); };
  $('#nav').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) go(b.dataset.id); });
  $('#site-footer').addEventListener('click', (e) => { const a = e.target.closest('a[data-nav]'); if (a) { e.preventDefault(); go(a.dataset.nav); } });
  $('.nav-toggle').addEventListener('click', () => { const o = $('.nav-menu').classList.toggle('open'); $('.nav-toggle').classList.toggle('open', o); $('.nav-toggle').setAttribute('aria-expanded', o); });
  $('#main').addEventListener('click', async (e) => {
    const chip = e.target.closest('.chip[data-cat]'); if (chip) { catFilter = chip.dataset.cat; return render(); }
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const sec = SECTIONS.find((s) => s.id === current), act = btn.dataset.act;
    if (act === 'add') return openForm(sec, null);
    if (act === 'bulk') return openBulk(sec);
    const i = Number(btn.closest('[data-i]').dataset.i), items = [...(state[sec.key] || [])];
    if (act === 'edit') return openForm(sec, i);
    if (act === 'del') { if (!confirm(`Hapus "${sec.title(items[i])}"? Tindakan ini tidak bisa dibatalkan.`)) return; items.splice(i, 1); }
    if (act === 'up' || act === 'down') { const j = act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; }
    try { await save(sec.key, items); toast('Tersimpan. Website sudah diperbarui.', 'ok'); render(); } catch (err) { toast(err.message, 'err'); }
  });
  $('#logout').addEventListener('click', async (e) => { e.preventDefault(); try { await fetch('/api/logout', { method: 'POST' }); } catch {} location.href = '/pages/login.html'; });

  (async () => {
    try { try { icon = (await import('/admin/icons.js')).icon; } catch {} const out = await api('/api/admin-content'); state = out.effective; mode = out.mode; if (!SECTIONS.some((x) => x.id === current)) current = 'slider'; render(); }
    catch (err) { $('#main').innerHTML = `<div class="banner err">Gagal memuat data: ${esc(err.message)}</div>`; }
  })();
})();
