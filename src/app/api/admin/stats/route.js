// src/app/api/admin/stats/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req) {
  try {
    // Tangkap filter dari URL, defaultnya 7 hari
    const url = new URL(req.url);
    const filterDays = parseInt(url.searchParams.get("filter")) || 7;

    // 1. Ambil Total Data Keseluruhan (Untuk Kartu Atas)
    const totalDocs = await prisma.document.count();
    const totalUsers = await prisma.user.count({ where: { role: 'USER' } });
    const totalEmployees = await prisma.employee.count();

    // 2. Siapkan Array Tanggal Mundur (Sesuai filter)
    const chartData = [];
    const today = new Date();

    // Loop untuk bikin data per hari (dari N hari yang lalu sampai hari ini)
    for (let i = filterDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      
      // Bikin batas awal (00:00:00) dan akhir (23:59:59) untuk hari itu
      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));

      // Hitung jumlah dokumen yang dibuat di hari tersebut
      const docCount = await prisma.document.count({
        where: {
          createdAt: { gte: startOfDay, lte: endOfDay }
        }
      });

      // Hitung jumlah user yang daftar di hari tersebut
      const userCount = await prisma.user.count({
        where: {
          role: 'USER',
          createdAt: { gte: startOfDay, lte: endOfDay }
        }
      });

      // Format nama bulan untuk label di sumbu X (Contoh: "10 Mei")
      const label = startOfDay.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

      // Masukin ke array grafik
      chartData.push({
        name: label,
        dokumen: docCount,
        user: userCount
      });
    }

    return NextResponse.json({
      totalDocs,
      totalUsers,
      totalEmployees,
      chartData
    }, { status: 200 });

  } catch (error) {
    console.error("Stats API Error:", error);
    return NextResponse.json({ message: 'Gagal mengambil statistik' }, { status: 500 });
  }
}