/**
 * content.js — satu-satunya file yang perlu diedit untuk mengganti isi website.
 * Data bertanda "CONTOH" hanya placeholder: ganti dengan data asli sekolah.
 */
export const SITE = {
  name: 'SDN Bandarharjo 02',
  city: 'Semarang',
  address: 'Jl. Lodan Raya No. 1, Kel. Bandarharjo, Kec. Semarang Utara, Kota Semarang 50175',
  email: 'sdnbandarharjo02semarang@gmail.com',
  phone: '0243563228',
  kepsek: 'Nama Kepala Sekolah', // TODO: ganti dengan nama kepala sekolah
  oldSite: 'https://sdnbandarharjo02.dikdas.semarangkota.go.id',
  social: { facebook: '#', twitter: '#', youtube: '#', instagram: '#' }, // TODO isi link asli
};

export const STATS = [ // CONTOH — n angka = animasi hitung naik; n teks = tampil apa adanya
  { n: 350, s: '+', l: 'Peserta Didik' },
  { n: 15, s: '', l: 'Guru & Tenaga Kependidikan' },
  { n: 6, s: '', l: 'Rombongan Belajar' },
  { n: 'A', s: '', l: 'Akreditasi' },
];

export const MARQUEE = ['Berprestasi', 'Berkarakter', 'Ceria', 'Cinta Lingkungan', 'Kreatif', 'Santun', 'Cerdas'];

export const BERITA = [ // CONTOH
  { tag: 'Kegiatan', title: 'Upacara Bendera Hari Senin', date: '2026-09-28', icon: 'flag', img: 'contoh-1.jpg', text: 'Seluruh siswa mengikuti upacara bendera dengan tertib dan penuh semangat.' },
  { tag: 'Prestasi', title: 'Siswa Raih Juara Lomba Tingkat Kecamatan', date: '2026-09-20', icon: 'trophy', img: 'contoh-2.jpg', text: 'Selamat kepada para juara yang telah mengharumkan nama sekolah.' },
  { tag: 'Kegiatan', title: 'Jumat Bersih & Pembiasaan', date: '2026-09-18', icon: 'leaf', img: 'contoh-3.jpg', text: 'Menumbuhkan karakter peduli lingkungan melalui kerja bakti bersama.' },
];

export const PENGUMUMAN = [ // CONTOH — kategori: akademik | libur | kegiatan (warna di kalender halaman Pengumuman)
  { title: 'Jadwal Penilaian Tengah Semester Ganjil', date: '2026-10-05', kategori: 'akademik', text: 'Pelaksanaan PTS dimulai pekan depan. Siswa diharap membawa alat tulis lengkap.' },
  { title: 'Pembagian Rapor Tengah Semester', date: '2026-10-17', kategori: 'akademik', text: 'Orang tua/wali diharapkan hadir sesuai jadwal kelas masing-masing.' },
  { title: 'Libur Peringatan Hari Besar Nasional', date: '2026-10-28', kategori: 'libur', text: 'Kegiatan belajar mengajar diliburkan dan dimulai kembali sesuai kalender pendidikan.' },
  { title: 'Upacara Bendera', date: '2026-10-08', kategori: 'kegiatan', text: 'Kegiatan upacara bendera di sekolah.' },
  { title: 'Kegiatan Sekolah', date: '2026-10-09', kategori: 'kegiatan', text: 'Kegiatan sekolah sesuai agenda yang ditetapkan.' },
  { title: 'Pembelajaran Normal', date: '2026-10-15', kategori: 'akademik', text: 'Kegiatan belajar mengajar sesuai jadwal kelas.' },
  { title: 'Kegiatan Pramuka', date: '2026-10-22', kategori: 'kegiatan', text: 'Kegiatan kepramukaan di lingkungan sekolah.' },
];

export const LOMBA = [ // CONTOH
  { tag: 'Akademik', title: 'Olimpiade Sains Tingkat Kota', icon: 'flask', img: 'contoh-4.jpg', text: 'Ajang adu kemampuan IPA dan Matematika antar sekolah dasar se-Kota Semarang.' },
  { tag: 'Seni', title: 'Lomba Tari Daerah', icon: 'music', img: 'contoh-5.jpg', text: 'Mengenalkan dan melestarikan budaya lokal melalui seni tari.' },
  { tag: 'Olahraga', title: 'Turnamen Atletik & Futsal', icon: 'ball', img: 'contoh-6.jpg', text: 'Membina bakat olahraga siswa sejak dini.' },
  { tag: 'Literasi', title: 'Lomba Cerita & Mendongeng', icon: 'book', img: 'contoh-1.jpg', text: 'Menumbuhkan minat baca dan keberanian berbicara di depan umum.' },
];

// foto: taruh di /public/assets/images/galeri/ lalu tulis nama file-nya di "img"
export const GALERI = [ // CONTOH
  { cat: 'Kegiatan', title: 'Upacara Bendera', img: 'contoh-1.jpg' },
  { cat: 'Prestasi', title: 'Penyerahan Piala', img: 'contoh-2.jpg' },
  { cat: 'Kegiatan', title: 'Kerja Bakti', img: 'contoh-3.jpg' },
  { cat: 'Pembelajaran', title: 'Belajar di Kelas', img: 'contoh-4.jpg' },
  { cat: 'Pembelajaran', title: 'Praktik Sains', img: 'contoh-5.jpg' },
  { cat: 'Prestasi', title: 'Juara Lomba Seni', img: 'contoh-6.jpg' },
];

/**
 * SLIDER — slide di bagian atas Beranda. Urutan array = urutan tampil.
 * - type 'default' : gambar latar + judul/teks sambutan (hanya pakai 1 slide ini).
 * - type 'flyer'   : tampilkan flyer/poster utuh (event: Hari Batik, Pramuka, dll).
 * Cara ganti: taruh gambar di /public/assets/images/slider/ (jpg/png/webp/svg),
 * lalu tambah/hapus/ubah baris di bawah. Slide dengan "aktif: false" disembunyikan.
 * Opsional: "href" (flyer bisa diklik), "mulai"/"selesai" (YYYY-MM-DD) agar tampil otomatis
 * hanya pada rentang tanggal tertentu.
 */
export const SLIDER = [ // CONTOH — semua gambar masih dummy
  { type: 'default', img: 'sekolah-dummy.svg', alt: 'Gedung SDN Bandarharjo 02 (gambar contoh)' },
  { type: 'flyer', img: 'flyer-hari-batik.svg', alt: 'Flyer Hari Batik Nasional', href: '/pages/pengumuman.html' },
  { type: 'flyer', img: 'flyer-pramuka.svg', alt: 'Flyer Hari Pramuka' },
  { type: 'flyer', img: 'flyer-kemerdekaan.svg', alt: 'Flyer HUT Kemerdekaan RI', aktif: false },
];

export const TAUTAN = [
  { label: 'Dinas Pendidikan Kota Semarang', href: 'https://dikdas.semarangkota.go.id' },
  { label: 'Sang Juara (Kejuaraan Siswa)', href: 'https://sangjuara.semarangkota.go.id/kejuaraan_siswa?tingkat=&sekolah=327&q=' },
];

export const KURIKULUM = [ // CONTOH
  { m: 'Pendidikan Agama & Budi Pekerti', k: 'Kelas 1–6' },
  { m: 'Pendidikan Pancasila', k: 'Kelas 1–6' },
  { m: 'Bahasa Indonesia', k: 'Kelas 1–6' },
  { m: 'Matematika', k: 'Kelas 1–6' },
  { m: 'IPAS (Ilmu Pengetahuan Alam & Sosial)', k: 'Kelas 3–6' },
  { m: 'Pendidikan Jasmani, Olahraga & Kesehatan', k: 'Kelas 1–6' },
  { m: 'Seni & Budaya', k: 'Kelas 1–6' },
  { m: 'Bahasa Inggris / Muatan Lokal', k: 'Kelas 3–6' },
];

/** Tulisan tetap di halaman yang diubah admin (lihat assets/js/texts.js). Kosong = pakai tulisan asli. */
export const TEKS = {};

/**
 * Data hasil edit dari Panel Admin (disimpan di server, diambil lewat /api/content).
 * Jika gagal / belum ada perubahan, website tetap memakai data bawaan di atas.
 */
export async function loadLive() {
  livePromise ||= (async () => {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 2500);
      let live;
      if (EDIT) { // mode edit admin: ambil isi terbaru langsung (tanpa cache)
        const r = await fetch('/api/admin-content', { signal: ctl.signal, cache: 'no-store' });
        if (r.ok) live = (await r.json()).effective;
      }
      if (!live) {
        const res = await fetch('/api/content', { signal: ctl.signal });
        if (!res.ok) { clearTimeout(timer); return; }
        live = await res.json();
      }
      clearTimeout(timer);
      if (live.SITE) { const { social, ...rest } = live.SITE; Object.assign(SITE, rest); if (social) Object.assign(SITE.social, social); }
      if (live.TEKS && typeof live.TEKS === 'object') Object.assign(TEKS, live.TEKS);
      const lists = { STATS, BERITA, PENGUMUMAN, LOMBA, GALERI, SLIDER, KURIKULUM, TAUTAN };
      for (const [k, arr] of Object.entries(lists)) if (Array.isArray(live[k])) arr.splice(0, arr.length, ...live[k]);
    } catch { /* pakai data bawaan */ }
  })();
  return livePromise;
}
let livePromise;

/** true jika halaman dibuka dari Panel Admin (?edit=1): halaman tampil persis seperti aslinya + alat edit. */
export const EDIT = typeof location !== 'undefined' && /[?&]edit=1(&|$)/.test(location.search);
