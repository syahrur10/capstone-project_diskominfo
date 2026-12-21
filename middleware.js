/**
 * middleware.js — dijalankan Vercel SEBELUM halaman dikirim.
 * Belum login -> diarahkan ke halaman Masuk. Hanya halaman Masuk & Daftar yang terbuka.
 */
export const config = { matcher: ['/', '/index.html', '/pages/:path*'] };

const OPEN = /^\/pages\/(login|daftar|lupa-sandi|reset-sandi)(\.html)?$/;

async function loggedIn(cookieHeader) {
  const key = process.env.AUTH_SECRET;
  if (!key) return false;
  const raw = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith('sdn_session='));
  if (!raw) return false;
  const [payload, sig] = raw.slice('sdn_session='.length).split('.');
  if (!payload || !sig) return false;
  try {
    const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const hmac = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('HMAC', hmac, bytes(sig), new TextEncoder().encode(payload)))) return false;
    return JSON.parse(new TextDecoder().decode(bytes(payload))).exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (OPEN.test(url.pathname) || (await loggedIn(request.headers.get('cookie') || ''))) return undefined;
  const to = new URL('/pages/login.html', url);
  if (url.pathname !== '/' && url.pathname !== '/index.html') to.searchParams.set('next', url.pathname);
  return Response.redirect(to, 302);
}
