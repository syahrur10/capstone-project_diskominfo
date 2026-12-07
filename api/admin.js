/**
 * GET /admin            — panel admin (HTML)
 * GET /admin/app.js|css — berkas panel (app.css = CSS asli website + gaya khusus admin)
 * GET /admin/icons.js   — ikon yang sama dengan website
 * Semuanya hanya dilayani jika cookie sesi valid; jika tidak, diarahkan ke halaman login.
 */
const fs = require('fs');
const path = require('path');
const auth = require('./_lib/auth');

const ROOT = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
// Panel admin memakai CSS website yang sama persis (satu sumber), lalu ditambah gaya khusus admin.
const SITE_CSS = ['base', 'layout', 'effects', 'pages'];
const FILES = {
  'app.js': ['text/javascript; charset=utf-8', () => read('api', '_admin', 'app.js')],
  'icons.js': ['text/javascript; charset=utf-8', () => read('assets', 'js', 'icons.js')],
  'app.css': ['text/css; charset=utf-8', () => [...SITE_CSS.map((n) => read('assets', 'css', `${n}.css`)), read('api', '_admin', 'app.css')].join('\n')],
};

module.exports = function handler(req, res) {
  const session = auth.readSession(req);
  const file = new URL(req.url, 'http://x').searchParams.get('file');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!session) {
    if (file) { res.statusCode = 401; return res.end(); }
    res.statusCode = 302; res.setHeader('Location', '/pages/login.html'); return res.end();
  }
  if (file) {
    if (!Object.prototype.hasOwnProperty.call(FILES, file)) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', FILES[file][0]);
    return res.end(FILES[file][1]());
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(read('api', '_admin', 'app.html').replace('{{EMAIL}}', String(session.sub).replace(/[&<>"']/g, '')));
};
