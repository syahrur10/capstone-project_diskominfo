/**
 * texts.js — tulisan tetap di halaman (judul, sambutan, visi, misi, dll.) yang bisa diubah admin.
 * Perubahan disimpan sebagai TEKS = { "<halaman>|<teks asli>": "<teks baru>" } (daftar poin: "<halaman>|list|<no>": [..]).
 * Dipakai website (menerapkan perubahan) dan admin-edit.js (mengedit di tempat).
 */
import { TEKS } from './data/content.js';
import { icon } from './icons.js';

const SKIP = '[data-render],[data-ek],[data-site],form,#kalender-grid,#tampilan-bulan,#tampilan-daftar,#daftar-agenda,.slide-flyer,.stats,.filters,.agenda-item,.daftar-event,.kalender-legenda,.kalender-toolbar,.kalender-hari,.kalender-mode,.hs-dots,.ed-inline';
const INLINE = /^(BR|EM|STRONG|B|I)$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const page = () => location.pathname.replace(/index\.html$/, '');
export const keyOf = (orig) => `${page()}|${orig}`.slice(0, 300);
export const listKey = (i) => `${page()}|list|${i}`;

/** Elemen tulisan yang boleh diubah: judul, paragraf, kartu, kolom tabel statis (bukan isi daftar dinamis). */
export function textEls(forEdit = false) {
  const managed = forEdit ? new Set(cardGroups()) : null; // kartu yang dikelola lewat dialog tidak diedit per tulisan
  return [...document.querySelectorAll('main :is(h1,h2,h3,h4,p,li,th,blockquote)')].filter((el) =>
    !el.closest(SKIP) && !el.closest('ul.check-list') && !(managed && managed.has(el.closest('.feature')?.parentElement)) && norm(el.textContent) && [...el.children].every((c) => INLINE.test(c.tagName)));
}
/** Daftar poin (mis. Misi, Ekstrakurikuler): poin bisa ditambah dan dihapus. */
export const listEls = () => [...document.querySelectorAll('main ul.check-list')].filter((ul) => !ul.closest(SKIP));

/** Kelompok kartu sederhana (ikon + judul + keterangan), mis. "Sarana belajar": kartu bisa ditambah, diubah, dihapus. */
export const cardGroups = () => [...document.querySelectorAll('main .features')].filter((g) => !g.closest(SKIP) && [...g.children].every((c) =>
  c.matches('.feature') && c.children.length === 3 && c.querySelector(':scope > .icon') && c.querySelector(':scope > h3') && c.querySelector(':scope > p')));
export const cardKey = (i) => `${page()}|cards|${i}`;
export const readCards = (g) => [...g.children].map((c) => ({ i: c.querySelector('.icon').dataset.icon || 'image', t: norm(c.querySelector('h3').textContent), p: norm(c.querySelector('p').textContent) }));
const cardHtml = (x) => `<div class="feature"><div class="icon" data-icon="${esc(x.i)}" data-size="24">${icon(x.i, 24)}</div><h3>${esc(x.t)}</h3><p>${esc(x.p)}</p></div>`;

export function applyTexts() {
  cardGroups().forEach((g, i) => { g.dataset.ci = i; g.dataset.orig ||= JSON.stringify(readCards(g)); });
  textEls().forEach((el) => {
    el.dataset.orig ||= norm(el.textContent);
    const v = TEKS[keyOf(el.dataset.orig)];
    if (typeof v === 'string') el.textContent = v;
  });
  listEls().forEach((ul, i) => {
    ul.dataset.li = i;
    ul.dataset.orig ||= JSON.stringify([...ul.children].map((li) => norm(li.textContent)));
    const v = TEKS[listKey(i)];
    if (Array.isArray(v)) ul.innerHTML = v.map((t) => `<li>${esc(t)}</li>`).join('');
  });
  cardGroups().forEach((g, i) => {
    const v = TEKS[cardKey(i)];
    if (Array.isArray(v)) g.innerHTML = v.filter((x) => x && typeof x === 'object').map(cardHtml).join('');
  });
}
