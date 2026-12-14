/**
 * texts.js — tulisan tetap di halaman (judul, sambutan, visi, misi, dll.) yang bisa diubah admin.
 * Perubahan disimpan sebagai TEKS = { "<halaman>|<teks asli>": "<teks baru>" } (daftar poin: "<halaman>|list|<no>": [..]).
 * Dipakai website (menerapkan perubahan) dan admin-edit.js (mengedit di tempat).
 */
import { TEKS } from './data/content.js';

const SKIP = '[data-render],[data-ek],[data-site],form,#kalender-grid,#tampilan-bulan,#tampilan-daftar,#daftar-agenda,.slide-flyer,.stats,.filters,.agenda-item,.daftar-event,.kalender-legenda,.kalender-toolbar,.kalender-hari,.kalender-mode,.hs-dots,.ed-inline';
const INLINE = /^(BR|EM|STRONG|B|I)$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const page = () => location.pathname.replace(/index\.html$/, '');
export const keyOf = (orig) => `${page()}|${orig}`.slice(0, 300);
export const listKey = (i) => `${page()}|list|${i}`;

/** Elemen tulisan yang boleh diubah: judul, paragraf, kartu, kolom tabel statis (bukan isi daftar dinamis). */
export function textEls() {
  return [...document.querySelectorAll('main :is(h1,h2,h3,h4,p,li,th,blockquote)')].filter((el) =>
    !el.closest(SKIP) && !el.closest('ul.check-list') && norm(el.textContent) && [...el.children].every((c) => INLINE.test(c.tagName)));
}
/** Daftar poin (mis. Misi, Ekstrakurikuler): poin bisa ditambah dan dihapus. */
export const listEls = () => [...document.querySelectorAll('main ul.check-list')].filter((ul) => !ul.closest(SKIP));

export function applyTexts() {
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
}
