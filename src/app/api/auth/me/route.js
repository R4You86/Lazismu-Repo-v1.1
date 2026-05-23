// src/app/api/auth/me/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import jwt from 'jsonwebtoken';

export async function GET(req) {
  try {
    const token = req.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Tidak ada token akses' }, { status: 401 });
    }

    // Gunakan secret key fallback yang sama persis dengan file route dokumenmu
    const secretKey = process.env.JWT_SECRET || '0d2cfad7f0a8c82999e9ff9cbb88e02550bf81126b717d5acc75466f803bc7e36ee6ffd55c038cdd79ebbc3c6f13379fa4975ac91d84e14bc91b0439fd5805ec';
    const decoded = jwt.verify(token, secretKey);

    // JIKA YANG LOGIN ADALAH VALIDATOR / ADMIN
    if (decoded.role === 'ADMIN' || decoded.role === 'VALIDATOR') {
      const employee = await prisma.employee.findUnique({
        where: { id: decoded.id }
      });

      if (!employee) {
        return NextResponse.json({ message: 'Akun Validator/Admin tidak ditemukan' }, { status: 404 });
      }

      // Kirim data employee (tanpa password)
      const { password, ...employeeData } = employee;
      return NextResponse.json({ ...employeeData, role: decoded.role }, { status: 200 });
    }

    // JIKA YANG LOGIN ADALAH USER BIASA (MAHASISWA)
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        documents: {
          select: {
            id: true,
            codeId: true,
            title: true,
            status: true,
            createdAt: true,
            rejectReason: true,
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ message: 'User tidak ditemukan' }, { status: 404 });
    }

    const { password, ...userData } = user;
    return NextResponse.json({ ...userData, role: 'USER' }, { status: 200 });

  } catch (error) {
    console.error("Error Auth Me:", error);
    return NextResponse.json({ message: 'Sesi kedaluwarsa atau tidak valid' }, { status: 401 });
  }
}