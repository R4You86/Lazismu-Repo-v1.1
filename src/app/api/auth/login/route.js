// src/app/api/auth/login/route.js
// ⚠️  HANYA untuk USER biasa. Admin & Validator punya endpoint sendiri.
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    // 1. Cari HANYA di tabel User — tidak pernah menyentuh tabel Employee
    const user = await prisma.user.findUnique({ where: { email } });

    // Pesan error dibuat identik agar tidak bocorkan info (email ada/tidak)
    if (!user) {
      return NextResponse.json({ message: 'Email atau password salah.' }, { status: 401 });
    }

    // 2. Paksa role: meskipun data ada, harus USER
    if (user.role !== 'USER') {
      return NextResponse.json({ message: 'Email atau password salah.' }, { status: 401 });
    }

    // 3. Cek verifikasi email
    if (!user.isVerified) {
      return NextResponse.json({ message: 'Akun belum diverifikasi. Cek email kamu.' }, { status: 403 });
    }

    // 4. Cek password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json({ message: 'Email atau password salah.' }, { status: 401 });
    }

    // 5. Buat token dengan claim loginType — mencegah token user dipakai di route admin
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email, loginType: 'USER' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const response = NextResponse.json({
      message: 'Login berhasil!',
      user: { fullName: user.fullName, role: user.role }
    }, { status: 200 });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error('[Login User Error]', error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}