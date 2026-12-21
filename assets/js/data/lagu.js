/**
 * Bank soal Sambung Lagu dan Video. Guru boleh menambah di sini.
 * Pakai lagu milik publik atau lagu yang sudah ada izinnya.
 * Format lagu: [tingkat, judul, potongan, lanjutan yang BENAR, salah, salah, salah]
 */
const RAYA = 'Indonesia Raya', LIR = 'Lir-ilir';
export const LAGU = [
  [1, RAYA, 'Indonesia tanah airku,', 'tanah tumpah darahku', 'tempat aku bermain', 'pulau yang sangat indah', 'sawah hijau membentang'],
  [2, RAYA, 'Di sanalah aku berdiri,', 'jadi pandu ibuku', 'jadi anak yang pintar', 'menatap langit biru', 'bersama teman-temanku'],
  [3, RAYA, 'Indonesia kebangsaanku,', 'bangsa dan tanah airku', 'negeri yang kubanggakan', 'rumah kita bersama', 'dari desa sampai kota'],
  [4, RAYA, 'Marilah kita berseru,', 'Indonesia bersatu', 'Indonesia jaya', 'Indonesia maju', 'Indonesia damai'],
  [3, RAYA, 'Hiduplah tanahku,', 'hiduplah negeriku', 'suburlah sawahku', 'majulah desaku', 'jayalah pulauku'],
  [5, RAYA, 'Bangunlah jiwanya,', 'bangunlah badannya', 'bangunlah rumahnya', 'kuatkan hatinya', 'cerdaskan pikirnya'],
  [2, RAYA, 'Tanahku, negeriku', 'yang kucinta', 'yang permai', 'yang jaya', 'yang kaya'],
  [4, LIR, 'Lir-ilir, lir-ilir,', 'tandure wus sumilir', 'manuke wus mabur', 'banyune wus mili', 'srengengene wus metu'],
  [6, LIR, 'Tak ijo royo-royo,', 'tak sengguh temanten anyar', 'tak sawang saka kadohan', 'sawahe jembar tenan', 'godhonge padha tiba'],
  [6, LIR, 'Cah angon, cah angon,', 'penekno blimbing kuwi', 'jupukno pelem kuwi', 'giringen wedhus kuwi', 'tandurono pari kuwi'],
];
/* Video buatan guru (opsional). Taruh berkas di public/assets/video/ lalu isi, contoh:
 * { l: 3, src: '/assets/video/upacara.mp4', q: 'Apa yang dikibarkan?', o: ['Bendera', 'Layang-layang', 'Spanduk', 'Balon'] }
 * Jawaban benar selalu pilihan pertama. */
export const VIDEO_GURU = [];
