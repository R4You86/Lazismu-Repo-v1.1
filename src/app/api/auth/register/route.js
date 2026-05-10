// src/app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req) {
  try {
    const body = await req.json();
    const { fullName, email, phone, password } = body;

    // 1. Pastikan nggak ada kolom yang kosong
    if (!fullName || !email || !phone || !password) {
      return NextResponse.json({ message: 'Semua kolom wajib diisi bos!' }, { status: 400 });
    }

    // 2. CEK KESAMAAN DATA (Mesin Anti-Kloning)
    // Cari apakah ada user yang punya email ATAU nomor HP yang sama
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email },
          { phone: phone }
        ]
      }
    });

    // Kalau nemu data yang kembar, kita tolak pendaftarannya!
    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json({ message: 'Gagal: Email ini sudah terdaftar!' }, { status: 400 });
      }
      if (existingUser.phone === phone) {
        return NextResponse.json({ message: 'Gagal: Nomor HP/WA ini sudah digunakan!' }, { status: 400 });
      }
    }

    // 3. Kalau aman, enkripsi passwordnya
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Bikin kode OTP (Simulasi 6 angka random)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // 5. Simpan ke Database
    const newUser = await prisma.user.create({
      data: {
        fullName: fullName.toUpperCase(),
        email,
        phone,
        password: hashedPassword,
        role: 'USER',
        isVerified: false, 
        verificationCode: otpCode, // Simpan OTP ke database
      }
    });

    // (Nanti logika ngirim email OTP pakai Nodemailer ditaruh di sini)
    console.log(`[DEV] OTP untuk ${email} adalah: ${otpCode}`); // Biar gampang ngecek di terminal

    return NextResponse.json({ message: 'Registrasi berhasil! Silakan cek OTP.' }, { status: 201 });

  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}