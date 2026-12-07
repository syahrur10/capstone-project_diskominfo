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
      '/admin': './api/admin.js',
    };
    server.middlewares.use((req, res, next) => {
      const path = (req.url || '').split('?')[0].replace(/\/$/, '');
      const file = routes[path];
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
      },
    },
  },
});
