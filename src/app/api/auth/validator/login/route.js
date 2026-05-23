// src/app/api/auth/validator/login/route.js
// ⚠️  HANYA untuk VALIDATOR. Hanya query tabel Employee dengan role VALIDATOR.
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    // 1. Cari HANYA di tabel Employee dengan role VALIDATOR
    const employee = await prisma.employee.findUnique({ where: { email } });

    if (!employee || employee.role !== 'VALIDATOR') {
      return NextResponse.json({ message: 'Kredensial tidak valid.' }, { status: 401 });
    }

    // 2. Cek password
    const isValid = await bcrypt.compare(password, employee.password);
    if (!isValid) {
      return NextResponse.json({ message: 'Kredensial tidak valid.' }, { status: 401 });
    }

    // 3. Token dengan loginType EMPLOYEE
    const token = jwt.sign(
      { id: employee.id, role: 'VALIDATOR', email: employee.email, loginType: 'EMPLOYEE' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    const response = NextResponse.json({
      message: 'Login berhasil!',
      user: { fullName: employee.fullName, role: 'VALIDATOR' }
    }, { status: 200 });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (error) {
    console.error('[Login Validator Error]', error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}