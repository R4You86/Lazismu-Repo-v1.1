// src/proxy.js
import { NextResponse } from 'next/server';

// 👇 Nah, bagian ini yang diganti jadi "proxy"
export function proxy(req) {
  // Ambil token dari cookies (yang kita set pas login tadi)
  const token = req.cookies.get('token')?.value;
  const { pathname } = req.nextUrl;

  // 1. Proteksi halaman Admin: Kalau gak ada token, tendang ke halaman login
  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  // 2. Cegah user yang udah login buat buka halaman login/register lagi
  if (token && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/', req.url)); // Lempar ke beranda
  }

  // Kalau aman, silakan lanjut
  return NextResponse.next();
}

// Tentukan halaman mana aja yang mau diawasi sama proxy ini
export const config = {
  matcher: [
    '/admin/:path*', // Awasi semua halaman di dalam /admin
    '/login',
    '/register'
  ],
};