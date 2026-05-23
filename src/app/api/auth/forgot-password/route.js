// src/app/api/auth/forgot-password/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sendEmailOTP } from '@/lib/nodemailer';

// POST: Buat minta OTP lupa password
export async function POST(req) {
  try {
    const { email } = await req.json();

    // Pastiin cuma User biasa yang bisa lupa password
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ message: 'Email tidak terdaftar sebagai User!' }, { status: 404 });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    await prisma.user.update({
      where: { email },
      data: { verificationCode: otpCode }
    });

    await sendEmailOTP(email, otpCode, "Kode Reset Password Lazismu");

    return NextResponse.json({ message: 'Kode OTP reset password telah dikirim!' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal memproses permintaan.' }, { status: 500 });
  }
}

// PUT: Buat verifikasi OTP dan Ganti Password
export async function PUT(req) {
  try {
    const { email, otp, newPassword } = await req.json();

    const user = await prisma.user.findUnique({ where: { email } });
    
    // Cek OTP cocok apa nggak
    if (!user || user.verificationCode !== otp) {
      return NextResponse.json({ message: 'Kode OTP salah atau tidak valid!' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password dan kosongin lagi OTP-nya biar aman
    await prisma.user.update({
      where: { email },
      data: { 
        password: hashedPassword,
        verificationCode: null 
      }
    });

    return NextResponse.json({ message: 'Password berhasil diubah! Silakan login.' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengubah password.' }, { status: 500 });
  }
}