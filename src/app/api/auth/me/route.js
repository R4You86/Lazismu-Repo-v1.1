// app/api/auth/me/route.js
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';

export async function GET(req) {
  try {
    const token = req.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ message: 'Belum login' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'rahasia_negara_lazismu');
    
    // Cari user beserta dokumen yang pernah dia unggah
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { 
        fullName: true, 
        role: true,
        email: true, 
        phone: true,
        // AMBIL DATA DOKUMEN REAL-NYA DI SINI
        documents: {
          select: {
            id: true,
            codeId: true,
            title: true,
            status: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'desc' // Urutkan dari yang paling baru diupload
          }
        }
      } 
    });

    if (!user) {
      return NextResponse.json({ message: 'User tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Sesi tidak valid' }, { status: 401 });
  }
}