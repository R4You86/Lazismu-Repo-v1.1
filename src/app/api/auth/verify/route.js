// src/app/api/auth/verify/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    // 1. Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email: email }
    });

    if (!user) {
      return NextResponse.json({ message: 'Email tidak ditemukan!' }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ message: 'Akun sudah diverifikasi sebelumnya.' }, { status: 400 });
    }

    // 2. Cek apakah OTP cocok
    if (user.verificationCode !== otp) {
      return NextResponse.json({ message: 'Kode OTP salah atau tidak valid!' }, { status: 401 });
    }

    // 3. Kalau cocok, ubah status jadi verified dan hapus kode OTP di database
    await prisma.user.update({
      where: { email: email },
      data: {
        isVerified: true,
        verificationCode: null // Kosongin lagi biar aman
      }
    });

    return NextResponse.json({ message: 'Verifikasi berhasil!' }, { status: 200 });

  } catch (error) {
    console.error("Error Verify:", error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}