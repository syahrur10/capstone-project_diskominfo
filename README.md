## 🚀 Menjalankan di Komputer

Butuh **Node.js 18+**.

```bash
npm install
npm run dev        # buka http://localhost:5173
npm run build      # hasil produksi di folder dist/
npm run preview    # uji hasil build
```

<div align="center">

<img src="public/assets/images/logo-sdn-bandarharjo-02.png" alt="Logo SDN Bandarharjo 02" width="120">

# Website SDN Bandarharjo 02 Semarang

**Website resmi sekolah dasar yang ceria, interaktif, dan dilengkapi _Kuis Cerdas_ berbasis machine learning.**

![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

</div>

---

## 📖 Tentang Proyek

Proyek ini adalah **peningkatan (upgrade) website SDN Bandarharjo 02 Semarang**, sekolah dasar negeri di Kecamatan Semarang Utara, Kota Semarang. Website lama (`sdnbandarharjo02.dikdas.semarangkota.go.id`) bertampilan standar portal dinas; website baru ini dirancang ulang agar:

- 🎨 **Menarik & ramah anak**: warna diambil dari logo sekolah, penuh animasi ceria.
- 📱 **Responsif**: nyaman dibuka di HP, tablet, maupun komputer.
- 🧠 **Edukatif**: ada **Kuis Cerdas** yang soalnya menyesuaikan kemampuan tiap anak (machine learning).
- 🛠️ **Mudah dikelola**: seluruh isi (berita, pengumuman, galeri, kontak) cukup diedit di **satu file**.

> Struktur dan pendekatan teknis mengacu pada proyek sebelumnya, **Nepal Van Java** (Vite + HTML/CSS/JS murni, tanpa framework).

## 🖼️ Cuplikan Tampilan

> Foto latar pada cuplikan ini masih **gambar dummy** dan akan diganti foto asli sekolah.

| Beranda (hero) | Sambutan & marquee |
|---|---|
| ![Hero](docs/screenshots/beranda-hero.png) | ![Sambutan](docs/screenshots/beranda-sambutan.png) |

| Kuis Cerdas (soal) | Kuis Cerdas (hasil) |
|---|---|
| ![Soal](docs/screenshots/kuis-soal.png) | ![Hasil](docs/screenshots/kuis-hasil.png) |

## ✨ Fitur

### Halaman
| Halaman | Isi |
|---|---|
| **Beranda** | Hero animasi, statistik sekolah, sambutan kepala sekolah, keunggulan, promo kuis, berita, strip galeri, pengumuman |
| **Profil** | Tentang sekolah, visi & misi, fasilitas |
| **Akademik** | Daftar mata pelajaran, ekstrakurikuler |
| **Lomba** | Info lomba & prestasi |
| **Galeri** | Foto kegiatan dengan filter kategori + lightbox |
| **Kuis Cerdas** | Kuis asah otak adaptif (lihat bagian di bawah) |
| **Pengumuman** | Daftar pengumuman resmi |
| **Kontak & Pengaduan** | Alamat, peta, formulir yang terkirim lewat email (FormSubmit) |
| **Tautan** | Dropdown ke Dinas Pendidikan, Kemendikdasmen, Rapor Pendidikan, dll. |

### Tampilan & Interaksi
- Tampilan situs **profesional**: header putih yang menempel saat scroll, tipografi Newsreader + Manrope, palet navy–emas dari logo, ikon garis SVG
- Preloader logo hanya muncul **sekali per sesi** (kunjungan pertama), tidak muncul lagi saat pindah halaman
- Efek secukupnya: progress bar scroll, tombol kembali ke atas, angka statistik berhitung naik
- Gambar yang belum ada otomatis diganti placeholder, jadi tidak muncul ikon gambar rusak
- Menghormati pengaturan *reduced motion*
- **Halaman Kuis Cerdas sengaja tetap ceria**, dengan karakter SVG beranimasi (maskot Pak Hoot, 6 karakter pemain, ilustrasi soal)

## 🧠 Kuis Cerdas (Fitur Machine Learning)

Kuis asah otak untuk siswa SD dengan maskot burung hantu **Pak Hoot** (karakter SVG beranimasi), roket penanda progres, timer, suara, konfeti, dan papan juara.

**Topik:** Hitung Cepat · Pola Angka · Pola Gambar · Logika (10 tingkat kesulitan, soal dibuat otomatis).

**Cara kerja "Otak AI"** (`assets/js/quiz-engine.js`):

1. **Regresi logistik online (SGD)** memprediksi peluang anak menjawab benar:  
   `p = σ(w · x)`, lalu setelah tiap jawaban bobot diperbarui `w ← w + η(y − p)x − ηλw`.  
   Fitur `x`: bias, tingkat soal, topik (one-hot), akurasi topik, akurasi 5 soal terakhir, kecepatan menjawab.
2. **Estimasi kemampuan per topik** dengan *Item Response Theory 1PL* (mirip rating Elo).
3. **Pemilihan soal adaptif**: dipilih soal yang peluang benarnya paling dekat **70%** (zona belajar optimal), dengan bonus untuk topik terlemah.

**Catatan penting**
- Ini ML **ringan yang berjalan di browser**; data tersimpan di `localStorage` perangkat anak, **tanpa server dan tanpa mengirim data apa pun**.
- Ini **bukan tes IQ klinis**, hanya latihan asah otak. Hasil disebut *Skor Pintar* dan *Level Otak*.
- Pengembangan lanjutan: model Python (scikit-learn) atau TensorFlow.js dengan data banyak siswa.

## 🧰 Teknologi

- **Vite 5**: multi-page build
- **HTML5, CSS3, JavaScript (ES Modules)**: tanpa framework
- **Google Fonts**: Newsreader & Manrope (situs), Fredoka & Nunito (kuis)
- **Web Audio API & Canvas**: efek suara, konfeti, grafik hasil kuis
- **Vercel**: hosting

## 📁 Struktur Folder

```
sdn-bandarharjo-02/
├── index.html                  # Beranda
├── pages/                      # profil, akademik, lomba, galeri, kuis, pengumuman, kontak
├── assets/
│   ├── css/
│   │   ├── base.css            # variabel warna, tipografi, tombol
│   │   ├── layout.css          # header, menu, footer
│   │   ├── effects.css         # preloader (sekali per sesi), progress, placeholder gambar
│   │   ├── chars.css           # animasi karakter SVG kuis
│   │   ├── pages.css           # tampilan tiap halaman
│   │   └── quiz.css            # tampilan kuis
│   └── js/
│       ├── data/content.js     # ⭐ ISI WEBSITE (edit di sini)
│       ├── main.js             # menu, render data, galeri, form
│       ├── components.js       # header & footer
│       ├── effects.js          # semua animasi
│       ├── quiz-engine.js      # Otak AI (machine learning)
│       └── quiz-ui.js          # tampilan & alur kuis
├── public/assets/images/       # logo, hero-bg, sambutan, galeri/
├── docs/screenshots/
├── vite.config.js
└── vercel.json
```

## ✏️ Mengelola Konten

Semua isi website ada di **`assets/js/data/content.js`**:

| Yang ingin diubah | Variabel |
|---|---|
| Alamat, email (juga tujuan formulir pengaduan), telepon, sosial media | `SITE` |
| Statistik beranda | `STATS` |
| Berita / Pengumuman / Lomba | `BERITA` / `PENGUMUMAN` / `LOMBA` |
| Foto galeri | `GALERI` |
| Mata pelajaran | `KURIKULUM` |
| Slider beranda (flyer event) | `SLIDER` — gambar di `public/assets/images/slider/` |
| Menu Tautan | `TAUTAN` |

**Mengganti foto:** timpa file di `public/assets/images/` (`hero-bg.jpg`, `page-hero.jpg`, `sambutan.jpg`) dan `public/assets/images/galeri/` dengan nama yang sama, atau ubah nama file di `content.js`.

## ☁️ Deploy ke Vercel

1. Push project ke GitHub.
2. Di Vercel: **Add New Project** → pilih repository.
3. Biarkan pengaturan bawaan (`vercel.json` sudah disiapkan). Klik **Deploy**.

## ⚠️ Status & Catatan

Proyek ini masih dalam tahap pengembangan. Beberapa hal **masih placeholder** dan harus diganti data asli sebelum rilis:

- [ ] Link sosial media. Untuk formulir pengaduan: kirim 1 pesan uji coba lalu klik tautan aktivasi FormSubmit di email sekolah (hanya sekali)
- [ ] Data bertanda **"CONTOH"**: jumlah siswa/guru, akreditasi, visi-misi, berita, pengumuman, nama kepala sekolah
- [ ] Foto latar & galeri (saat ini gambar ilustrasi dummy)
- [ ] Sejarah singkat sekolah dan daftar ekstrakurikuler
- [ ] Review bank soal logika oleh guru agar sesuai kurikulum

## 🗺️ Rencana Pengembangan

- Halaman detail berita
- Data guru & tenaga kependidikan
- Topik kuis tambahan (memori, bahasa)
- Hero foto berbeda di tiap halaman

## 🙌 Kredit

- Dikembangkan sebagai proyek untuk **SDN Bandarharjo 02 Semarang**
- Referensi struktur: proyek *Nepal Van Java*
- Pengembang: _(isi namamu di sini)_ · Dosen pembimbing: _(isi nama dospem)_

---

<div align="center">Dibuat dengan ❤️ untuk generasi cerdas Bandarharjo</div>
## 🔐 Akun

Semua halaman wajib login. Pengunjung membuat akun di `/pages/daftar.html`; admin masuk lewat halaman Masuk yang sama.
Di Vercel wajib ada `AUTH_SECRET` dan Blob store. **Jangan ganti `AUTH_SECRET`** setelah ada pendaftar: akun disimpan terenkripsi dengan kunci itu.
