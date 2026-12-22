import { defineConfig } from 'vite';
import { resolve } from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Saat `npm run dev`, Vite tidak menjalankan folder /api seperti Vercel.
// Plugin ini memasang endpoint yang sama (login, logout, /admin) agar bisa dicoba di komputer.
const adminApiDev = () => ({
  name: 'admin-api-dev',
  configureServer(server) {
    const routes = {
      '/api/login': './api/login.js',
      '/api/logout': './api/logout.js',
      '/api/register': './api/register.js',
      '/api/me': './api/me.js',
      '/api/forgot': './api/forgot.js',
      '/api/reset': './api/reset.js',
      '/api/users': './api/users.js',
      '/api/content': './api/content.js',
      '/api/admin-content': './api/admin-content.js',
      '/api/upload': './api/upload.js',
      '/admin': './api/admin.js',
    };
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url || '/', 'http://localhost');
      const path = url.pathname.replace(/\/$/, '');
      // sama seperti middleware.js di Vercel: halaman hanya untuk yang sudah login
      const isPage = url.pathname === '/' || url.pathname === '/index.html' || /^\/pages\/(?!login|daftar|lupa-sandi|reset-sandi)[\w-]+(\.html)?$/.test(url.pathname);
      if (isPage && !require('./api/_lib/auth.js').readAnySession(req)) {
        res.statusCode = 302;
        res.setHeader('Location', '/pages/login.html' + (url.pathname.startsWith('/pages/') ? `?next=${encodeURIComponent(url.pathname)}` : ''));
        return res.end();
      }
      // berkas panel admin: /admin/app.js -> /api/admin?file=app.js
      if (path.startsWith('/admin/')) req.url = `/api/admin?file=${encodeURIComponent(path.slice(7))}`;
      // foto hasil unggah saat mode lokal
      if (path.startsWith('/uploads/')) {
        const buf = require('./api/_lib/store.js').localUpload(path.slice(9));
        if (!buf) { res.statusCode = 404; return res.end(); }
        res.setHeader('Content-Type', { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[path.split('.').pop()] || 'application/octet-stream');
        return res.end(buf);
      }
      const file = path.startsWith('/admin/') ? routes['/admin'] : routes[path];
      if (!file) return next();
      Promise.resolve(require(file)(req, res)).catch((err) => {
        console.error(err);
        res.statusCode = 500;
        res.end('Terjadi kesalahan server.');
      });
    });
  },
});

// Multi-page: setiap halaman HTML didaftarkan sebagai entry build.
export default defineConfig({
  root: '.',
  plugins: [adminApiDev()],
  build: {
    target: 'es2022', // dibutuhkan untuk top-level await di main.js
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        profil: resolve(__dirname, 'pages/profil.html'),
        akademik: resolve(__dirname, 'pages/akademik.html'),
        lomba: resolve(__dirname, 'pages/lomba.html'),
        galeri: resolve(__dirname, 'pages/galeri.html'),
        pengumuman: resolve(__dirname, 'pages/pengumuman.html'),
        kontak: resolve(__dirname, 'pages/kontak.html'),
        kuis: resolve(__dirname, 'pages/kuis.html'),
        login: resolve(__dirname, 'pages/login.html'),
        daftar: resolve(__dirname, 'pages/daftar.html'),
        'lupa-sandi': resolve(__dirname, 'pages/lupa-sandi.html'),
        'reset-sandi': resolve(__dirname, 'pages/reset-sandi.html'),
        'daftar-user': resolve(__dirname, 'pages/daftar-user.html'),
      },
    },
  },
});
