// src/app/api/setting/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 1. GET: Ambil semua riwayat folder drive dari database
export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      orderBy: { createdAt: 'desc' } // Urutkan dari yang terbaru
    });
    return NextResponse.json(settings, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengambil data' }, { status: 500 });
  }
}

// 2. POST: Tambah folder baru & Otomatis jadikan "Aktif"
export async function POST(req) {
  try {
    const body = await req.json();

    // Matikan dulu semua folder yang lagi aktif
    await prisma.setting.updateMany({
      where: { isActive: true },
      data: { isActive: false }
    });

    // Bikin folder baru dan jadikan satu-satunya yang aktif
    const newSetting = await prisma.setting.create({
      data: {
        emailStorage: body.emailStorage,
        folderName: body.folderName,
        folderLink: body.folderLink,
        folderId: body.folderId,
        isActive: true
      }
    });

    return NextResponse.json(newSetting, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal menyimpan folder baru' }, { status: 500 });
  }
}

// 3. PATCH: Mengaktifkan ulang folder lama yang udah mati
export async function PATCH(req) {
  try {
    const { id } = await req.json();

    // Matikan semua folder dulu
    await prisma.setting.updateMany({
      data: { isActive: false }
    });

    // Aktifkan HANYA folder yang diklik
    const updatedSetting = await prisma.setting.update({
      where: { id: id },
      data: { isActive: true }
    });

    return NextResponse.json(updatedSetting, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal mengubah status' }, { status: 500 });
  }
}