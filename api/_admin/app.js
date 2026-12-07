/* app.js — panel admin: edit isi website (slider, foto, galeri, berita, dll). Tanpa framework. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const imgSrc = (v, folder) => (!v ? '' : /^(https?:)?\/\//.test(v) || v.startsWith('/') ? v : `/assets/images/${folder || 'galeri'}/${v}`);
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setPath = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); ks.reduce((a, k) => (a[k] = a[k] || {}), o)[last] = v; };

  let state = null, mode = null, current = 'slider';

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
        <div class="imgprev">${val ? `<img src="${esc(imgSrc(val, sec.folder))}" alt="" onerror="this.remove()">` : 'Belum ada foto'}</div>
        <input type="hidden" name="${name}" value="${esc(val)}">
        <div class="row"><label class="btn ghost sm" style="display:inline-flex">Pilih foto<input type="file" accept="image/*" hidden></label>
        <button type="button" class="btn danger sm rm">Hapus foto</button></div><small class="st"></small></div>`;
    }
    const type = f.t === 'date' ? 'date' : f.t === 'url' ? 'text' : 'text';
    return `<label>${label}<input type="${type}" name="${name}" value="${esc(val)}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} ${f.list ? `list="${f.list}"` : ''} ${f.req ? 'required' : ''}></label>`;
  }
  function bindImages(form, sec) {
    form.querySelectorAll('.imgf').forEach((box) => {
      const hidden = $('input[type=hidden]', box), st = $('.st', box), prev = $('.imgprev', box);
      const show = (v) => { prev.innerHTML = v ? `<img src="${esc(imgSrc(v, sec.folder))}" alt="" onerror="this.remove()">` : 'Belum ada foto'; };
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

  /* ---------- Tampilan ---------- */
  function renderNav() {
    $('#nav').innerHTML = SECTIONS.map((s) => `<button type="button" data-id="${s.id}" class="${s.id === current ? 'on' : ''}">${esc(s.label)}</button>`).join('');
  }
  function banner() {
    if (mode === null) return `<div class="banner err"><b>Penyimpanan belum aktif.</b> Perubahan belum bisa disimpan. Di Vercel: Storage → Create → Blob (pilih <b>Public</b>) → hubungkan ke proyek ini, lalu Redeploy.</div>`;
    if (mode === 'local') return `<div class="banner info">Mode lokal (komputer sendiri): data disimpan di folder <code>.data</code>.</div>`;
    return '';
  }
  function render() {
    renderNav();
    const sec = SECTIONS.find((s) => s.id === current);
    const head = `${banner()}<h1>${esc(sec.label)}</h1><p class="desc">${esc(sec.desc)}</p>`;
    if (sec.kind === 'form') return renderForm(sec, head);
    const items = state[sec.key] || [];
    const cats = sec.key === 'GALERI' ? `<datalist id="cats">${[...new Set(items.map((i) => i.cat))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>` : '';
    const hasImg = sec.fields.some((f) => f.t === 'image');
    $('#main').innerHTML = `${head}${cats}<div class="bar"><button class="btn gold" data-act="add">+ Tambah ${esc(sec.noun)}</button>${sec.bulk ? '<button class="btn" data-act="bulk">Unggah banyak foto</button>' : ''}</div>
      ${items.length ? `<div class="cards">${items.map((it, i) => `<div class="card ${it.aktif === false ? 'off' : ''}">
        ${hasImg ? `<div class="thumb">${it.img ? `<img src="${esc(imgSrc(it.img, sec.folder))}" alt="" loading="lazy" onerror="this.replaceWith('Foto belum tersedia')">` : 'Tanpa foto'}</div>` : ''}
        <div class="body"><b>${esc(sec.title(it))}</b><small>${esc(sec.sub(it) || '')}</small></div>
        <div class="tools" data-i="${i}"><button class="btn ghost sm" data-act="up" title="Naik">▲</button><button class="btn ghost sm" data-act="down" title="Turun">▼</button>
        <button class="btn ghost sm" data-act="edit">Edit</button>${sec.noDelete && sec.noDelete(it) ? '' : '<button class="btn danger sm" data-act="del">Hapus</button>'}</div></div>`).join('')}</div>`
      : `<div class="empty">Belum ada data. Klik "+ Tambah ${esc(sec.noun)}".</div>`}`;
  }
  function renderForm(sec, head) {
    const data = state[sec.key] || {};
    $('#main').innerHTML = `${head}<form class="panel" id="site-form"><div class="fields">${sec.fields.map((f) => fieldHtml(f, getPath(data, f.n), sec)).join('')}</div>
      <div class="row" style="margin-top:1.2rem"><button class="btn gold" type="submit">Simpan perubahan</button></div></form>`;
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
      <div class="dlg-actions"><button type="button" class="btn ghost" id="cancel">Batal</button><button type="submit" class="btn gold">Simpan</button></div>`;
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
      <div class="dlg-actions"><button type="button" class="btn ghost" id="cancel">Batal</button><button type="submit" class="btn gold">Unggah</button></div>`;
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
  $('#nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { current = b.dataset.id; render(); } });
  $('#main').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const sec = SECTIONS.find((s) => s.id === current), act = btn.dataset.act;
    if (act === 'add') return openForm(sec, null);
    if (act === 'bulk') return openBulk(sec);
    const i = Number(btn.parentElement.dataset.i), items = [...(state[sec.key] || [])];
    if (act === 'edit') return openForm(sec, i);
    if (act === 'del') { if (!confirm(`Hapus "${sec.title(items[i])}"? Tindakan ini tidak bisa dibatalkan.`)) return; items.splice(i, 1); }
    if (act === 'up' || act === 'down') { const j = act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; }
    try { await save(sec.key, items); toast('Tersimpan. Website sudah diperbarui.', 'ok'); render(); } catch (err) { toast(err.message, 'err'); }
  });
  $('#logout').addEventListener('click', async () => { try { await fetch('/api/logout', { method: 'POST' }); } catch {} location.href = '/pages/login.html'; });

  (async () => {
    try { const out = await api('/api/admin-content'); state = out.effective; mode = out.mode; render(); }
    catch (err) { $('#main').innerHTML = `<div class="banner err">Gagal memuat data: ${esc(err.message)}</div>`; }
  })();
})();
