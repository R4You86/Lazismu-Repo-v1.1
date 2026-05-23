// src/app/api/auth/admin/login/route.js
// ⚠️  HANYA untuk ADMIN. Hanya query tabel Employee dengan role ADMIN.
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    // 1. Cari HANYA di tabel Employee dengan role ADMIN
    const employee = await prisma.employee.findUnique({ where: { email } });

    // Selalu pakai pesan identik — tidak bocorkan apakah email terdaftar
    if (!employee || employee.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Kredensial tidak valid.' }, { status: 401 });
    }

    // 2. Cek password
    const isValid = await bcrypt.compare(password, employee.password);
    if (!isValid) {
      return NextResponse.json({ message: 'Kredensial tidak valid.' }, { status: 401 });
    }

    // 3. Token dengan loginType ADMIN — tidak bisa dipakai di route user/validator
    const token = jwt.sign(
      { id: employee.id, role: 'ADMIN', email: employee.email, loginType: 'EMPLOYEE' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' } // Sesi lebih pendek untuk akun privileged
    );

    const response = NextResponse.json({
      message: 'Login berhasil!',
      user: { fullName: employee.fullName, role: 'ADMIN' }
    }, { status: 200 });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 jam
    });

    return response;
  } catch (error) {
    console.error('[Login Admin Error]', error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}