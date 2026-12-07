/**
 * GET /admin            — panel admin (HTML)
 * GET /admin/app.js|css — berkas panel
 * Semuanya hanya dilayani jika cookie sesi valid; jika tidak, diarahkan ke halaman login.
 */
const fs = require('fs');
const path = require('path');
const auth = require('./_lib/auth');

const FILES = { 'app.js': 'text/javascript; charset=utf-8', 'app.css': 'text/css; charset=utf-8' };
const read = (name) => fs.readFileSync(path.join(__dirname, '_admin', name), 'utf8');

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
    if (!FILES[file]) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', FILES[file]);
    return res.end(read(file));
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(read('app.html').replace('{{EMAIL}}', String(session.sub).replace(/[&<>"']/g, '')));
};
