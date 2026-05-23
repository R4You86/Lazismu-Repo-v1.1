// src/app/api/auth/resend-otp/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendEmailOTP } from '@/lib/nodemailer'; // <-- Panggil tukang pos

export async function POST(req) {
  try {
    const { email } = await req.json();
    
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();

    await prisma.user.update({
      where: { email },
      data: { verificationCode: newOtp }
    });

    // KIRIM ULANG EMAIL OTP
    await sendEmailOTP(email, newOtp, "Kirim Ulang Kode OTP Lazismu");

    return NextResponse.json({ message: 'OTP berhasil dikirim ulang ke email!' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'User tidak ditemukan atau error server' }, { status: 500 });
  }
}