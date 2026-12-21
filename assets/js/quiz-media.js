/** quiz-media.js — soal Sambung Lagu & Tebak Video (animasi dibuat acak di browser). */
import { LAGU, VIDEO_GURU } from './data/lagu.js';
import { art } from './chars.js';

const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const mix = (a) => [...a].sort(() => Math.random() - .5);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const make = (topic, level, html, ans, opts, hint, explain, extra) => ({ topic, level, html: `<div>${html}</div>`, options: opts.map(String), answer: opts.indexOf(ans), hint, explain, ...extra });
const NAMA = { fish: 'ikan', butterfly: 'kupu-kupu', cat: 'kucing', dog: 'anjing', frog: 'katak', panda: 'panda', lion: 'singa', elephant: 'gajah' };

export function genLagu(l, used) {
  const all = LAGU.map((x, i) => [x, i]);
  const free = all.filter(([, i]) => !used.has('S' + i));
  const [x, i] = (free.length ? free : all).sort((a, b) => Math.abs(a[0][0] - l) - Math.abs(b[0][0] - l) || Math.random() - .5)[0];
  used.add('S' + i);
  const [lv, judul, cue, benar, ...salah] = x;
  return make('lagu', lv, `<small>Lagu ${judul}. Apa lanjutannya?</small><br>“${cue} …”`, benar, mix([benar, ...salah]),
    'Nyanyikan pelan-pelan di dalam hati.', `${cue} ${benar}.`, { say: cue });
}

const sprite = (stage, name, css = '') => { const d = document.createElement('div'); d.className = 'actor'; d.style.cssText = css; d.innerHTML = art(name, 70); stage.append(d); return d; };
const walk = (el, ms, delay) => el.animate([{ left: '-90px' }, { left: '100%' }], { duration: ms, delay, fill: 'both' }).finished;

export function genVideo(l) {
  const guru = VIDEO_GURU.length && Math.random() < .5 ? VIDEO_GURU[R(0, VIDEO_GURU.length - 1)] : null;
  if (guru) return make('video', guru.l, guru.q, guru.o[0], mix(guru.o), 'Tonton sekali lagi.', `Jawabannya ${guru.o[0]}.`, { src: guru.src });
  const names = mix(Object.keys(NAMA));
  const speed = 3400 - l * 150;
  const jenis = R(0, 2);
  if (jenis === 0) { // hitung hewan yang lewat
    const [a, b] = names, n = R(2, 3 + Math.floor(l / 3)), m = R(1, 2 + Math.floor(l / 4));
    const list = mix([...Array(n).fill(a), ...Array(m).fill(b)]);
    return make('video', l, `Ada berapa <b>${NAMA[a]}</b> yang lewat?`, n, mix([n - 1, n, n + 1, n + 2]), `Hitung ${NAMA[a]} saja.`, `${NAMA[a]} yang lewat ada ${n}.`,
      { play: (s) => Promise.all(list.map((x, k) => walk(sprite(s, x, `top:${30 + (k % 2) * 75}px`), speed, k * (750 - l * 30)))) });
  }
  if (jenis === 1) { // urutan lewat
    const list = names.slice(0, l > 5 ? 4 : 3), last = Math.random() < .5, pos = last ? list.length - 1 : 0;
    const opts = mix(names.slice(0, 4).map((x) => NAMA[x]));
    return make('video', l, `Siapa yang lewat paling <b>${last ? 'akhir' : 'awal'}</b>?`, NAMA[list[pos]], opts, 'Perhatikan urutannya.', `Urutannya: ${list.map((x) => NAMA[x]).join(', ')}.`,
      { play: async (s) => { for (const x of list) { const el = sprite(s, x, 'top:65px'); await walk(el, speed * .6, 0); el.remove(); } } });
  }
  // kotak diacak: di mana ikannya?
  const POS = ['Kiri', 'Tengah', 'Kanan'], swaps = [], at = [0, 1, 2], start = R(0, 2);
  for (let k = 0; k < 2 + Math.floor(l / 2); k++) { const [i, j] = mix([0, 1, 2]); swaps.push([i, j]); }
  let fish = start; swaps.forEach(([i, j]) => { if (fish === i) fish = j; else if (fish === j) fish = i; });
  return make('video', l, 'Di kotak mana <b>ikannya</b> sekarang?', POS[fish], POS, 'Ikuti satu kotak dengan matamu.', `Ikannya ada di kotak ${POS[fish].toLowerCase()}.`, {
    play: async (s) => {
      const x = (p) => `${10 + p * 32}%`;
      const boxes = at.map((p) => sprite(s, 'qmark', `top:65px;left:${x(p)}`));
      boxes[start].innerHTML = art('fish', 70); await wait(1500); boxes[start].innerHTML = art('qmark', 70); await wait(400);
      const where = [...boxes];
      for (const [i, j] of swaps) {
        [where[i], where[j]] = [where[j], where[i]];
        where[i].style.left = x(i); where[j].style.left = x(j);
        await wait(850 - l * 40);
      }
    },
  });
}
