// src/app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sendEmailOTP } from '@/lib/nodemailer';

export async function POST(req) {
  try {
    const body = await req.json();
    const { fullName, email, phone, password, confirm } = body; // Ambil 'confirm' juga dari frontend

    // 1. Pastikan nggak ada kolom dasar yang kosong
    if (!fullName || !email || !phone || !password) {
      return NextResponse.json({ message: 'Semua kolom wajib diisi bos!' }, { status: 400 });
    }

    // 2. SATPAM BARU: Cek panjang password (minimal 6 karakter)
    if (password.length < 6) {
      return NextResponse.json({ message: 'Gagal: Password minimal harus 6 karakter!' }, { status: 400 });
    }

    // 3. SATPAM BARU: Cek apakah password cocok dengan konfirmasi password
    if (confirm && password !== confirm) {
      return NextResponse.json({ message: 'Gagal: Password dan Konfirmasi Password tidak cocok!' }, { status: 400 });
    }

    if (phone.length < 9) {
      return NextResponse.json({ message: 'Gagal: Nomor HP Tidak Valid' }, { status: 400 });
    }

    // 4. CEK KESAMAAN DATA (Mesin Anti-Kloning)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email },
          { phone: phone }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json({ message: 'Gagal: Email ini sudah terdaftar!' }, { status: 400 });
      }
      if (existingUser.phone === phone) {
        return NextResponse.json({ message: 'Gagal: Nomor HP/WA ini sudah digunakan!' }, { status: 400 });
      }
    }

    // 5. Jika lolos semua validasi, buat kode OTP random
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // 6. PERBAIKAN ALUR: Kirim email OTP dulu! 
    // Kalau config .env salah, dia langsung mental ke 'catch' dan batal nge-create data di DB
    await sendEmailOTP(email, otpCode, "Kode Verifikasi Pendaftaran Lazismu");

    // 7. Enkripsi password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 8. Simpan ke Database setelah email dipastikan aman terkirim
    const newUser = await prisma.user.create({
      data: {
        fullName: fullName.toUpperCase(),
        email,
        phone,
        password: hashedPassword,
        role: 'USER',
        isVerified: false, 
        verificationCode: otpCode, 
      }
    });

    return NextResponse.json({ message: 'Registrasi berhasil! Silakan cek email untuk OTP.' }, { status: 201 });

  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json({ 
      message: 'Terjadi kesalahan server. Pastikan setingan EMAIL_USER dan EMAIL_PASS di .env sudah benar!' 
    }, { status: 500 });
  }
}