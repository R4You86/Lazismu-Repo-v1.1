// src/app/api/auth/login/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;

    // 1. Cari user di database berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email: email }
    });

    // 2. Kalau user gak ketemu
    if (!user) {
      return NextResponse.json({ message: 'Email tidak ditemukan!' }, { status: 404 });
    }

    // 3. Cek apakah password yang diinput cocok dengan di database
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json({ message: 'Password salah!' }, { status: 401 });
    }

    // (Opsional) Cek apakah akun sudah diverifikasi OTP atau belum
    if (!user.isVerified) {
      return NextResponse.json({ message: 'Akun belum diverifikasi!' }, { status: 403 });
    }

    // 4. Bikin token akses (JWT) biar user tetap login saat pindah halaman
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' } // Token berlaku 1 hari
    );

    // 5. Masukkan token ke dalam Cookies (Biar dibaca sama middleware)
    const response = NextResponse.json({ 
      message: 'Login berhasil!',
      role: user.role 
    }, { status: 200 });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24, // 1 hari dalam detik
    });

    return response;

  } catch (error) {
    console.error("Error Login:", error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}