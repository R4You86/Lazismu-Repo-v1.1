// src/app/api/admin/users/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Nampilin data yang rolenya cuma 'USER' (Pendaftar umum)
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'USER' },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengambil data user' }, { status: 500 });
  }
}

// Hapus User (Ambil ID dari ?id=...)
export async function DELETE(req) {
  try {
    // Tangkap ID dari parameter URL
    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: 'ID tidak ditemukan' }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'User berhasil dihapus' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal menghapus user' }, { status: 500 });
  }
}