// src/app/api/auth/resend-otp/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { email } = await req.json();
    
    // 1. Generate OTP baru 6 digit
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Update di database
    const user = await prisma.user.update({
      where: { email },
      data: { verificationCode: newOtp }
    });

    // 3. (Nantinya) Kirim email di sini
    console.log(`OTP Baru untuk ${email}: ${newOtp}`);

    return NextResponse.json({ message: 'OTP berhasil diperbarui' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'User tidak ditemukan atau error server' }, { status: 500 });
  }
}