// proxy.js  (nama file tidak diubah sesuai permintaan)
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function proxy(req) {
  const token = req.cookies.get('token')?.value;
  const { pathname } = req.nextUrl;

  // ============================================================
  // BYPASS: Aset statis, API, dan file sistem Next.js
  // ============================================================
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // ============================================================
  // Identifikasi jenis halaman
  // ============================================================
  const isUserLoginPath     = pathname === '/login';
  const isRegisterPath      = pathname === '/register';
  const isAdminLoginPath    = pathname === '/admin/login';
  const isValidatorLoginPath = pathname === '/validator/login';

  // Area yang butuh auth
  const isAdminArea     = pathname.startsWith('/admin') && !isAdminLoginPath;
  const isValidatorArea = pathname.startsWith('/validator') && !isValidatorLoginPath;
  const isUserArea      = pathname.startsWith('/unggah') || pathname.startsWith('/profil');
  const isDocumentPath  = pathname.startsWith('/document');

  // ============================================================
  // KASUS 1: Ada Token — Verifikasi & Routing
  // ============================================================
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      const { role, loginType } = payload;

      // ----------------------------------------------------------
      // ADMIN: Boleh akses /admin/*, /validator/*, /document/*
      // Pastikan loginType EMPLOYEE (bukan token user yang dicuri)
      // ----------------------------------------------------------
      if (role === 'ADMIN' && loginType === 'EMPLOYEE') {
        // Sudah login, usir dari halaman login manapun
        if (isAdminLoginPath || isValidatorLoginPath || isUserLoginPath || isRegisterPath) {
          return NextResponse.redirect(new URL('/admin', req.url));
        }
        if (!isAdminArea && !isValidatorArea && !isDocumentPath) {
          return NextResponse.redirect(new URL('/admin', req.url));
        }
        return NextResponse.next();
      }

      // ----------------------------------------------------------
      // VALIDATOR: Boleh akses /validator/*, /document/*
      // ----------------------------------------------------------
      if (role === 'VALIDATOR' && loginType === 'EMPLOYEE') {
        if (isValidatorLoginPath || isAdminLoginPath || isUserLoginPath || isRegisterPath) {
          return NextResponse.redirect(new URL('/validator', req.url));
        }
        if (isAdminArea) {
          return NextResponse.redirect(new URL('/validator', req.url));
        }
        if (!isValidatorArea && !isDocumentPath) {
          return NextResponse.redirect(new URL('/validator', req.url));
        }
        return NextResponse.next();
      }

      // ----------------------------------------------------------
      // USER BIASA: Boleh akses halaman publik, /unggah, /profil
      // Pastikan loginType USER (bukan token employee yang disalahgunakan)
      // ----------------------------------------------------------
      if (role === 'USER' && loginType === 'USER') {
        // Sudah login, usir dari halaman login/register
        if (isUserLoginPath || isRegisterPath) {
          return NextResponse.redirect(new URL('/', req.url));
        }
        // Blokir akses ke area admin/validator
        if (isAdminArea || isAdminLoginPath || isValidatorArea || isValidatorLoginPath) {
          return NextResponse.redirect(new URL('/', req.url));
        }
        return NextResponse.next();
      }

      // ----------------------------------------------------------
      // Token ada tapi role/loginType tidak dikenal → Kick & hapus token
      // ----------------------------------------------------------
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('token');
      return response;

    } catch (error) {
      // Token tidak valid / expired → Hapus cookie & arahkan ke login yang sesuai
      console.error('[Proxy Auth Error]', error.message);
      const loginTarget = isAdminArea || isAdminLoginPath
        ? '/admin/login'
        : isValidatorArea || isValidatorLoginPath
        ? '/validator/login'
        : '/login';

      const response = NextResponse.redirect(new URL(loginTarget, req.url));
      response.cookies.delete('token');
      return response;
    }
  }

  // ============================================================
  // KASUS 2: Tidak Ada Token — Tamu Publik
  // ============================================================

  // Halaman login admin & validator boleh diakses tanpa token (tujuannya memang login)
  if (isAdminLoginPath || isValidatorLoginPath) {
    return NextResponse.next();
  }

  // Area admin → arahkan ke login admin (bukan login user)
  if (isAdminArea) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  // Area validator → arahkan ke login validator
  if (isValidatorArea) {
    return NextResponse.redirect(new URL('/validator/login', req.url));
  }

  // Area user (unggah, profil) → arahkan ke login user
  if (isUserArea) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Halaman publik lainnya → izinkan
  return NextResponse.next();
}