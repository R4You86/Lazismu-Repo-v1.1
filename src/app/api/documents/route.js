// src/app/api/documents/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma'; // Helper prisma yang kita bikin di chat sebelumnya

// Fungsi GET: Untuk ngambil semua data dokumen buat ditampilin di tabel Bank Data
export async function GET(req) {
  try {
    // Ngambil data dari tabel Document di database, diurutin dari yang paling baru
    const documents = await prisma.document.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(documents, { status: 200 });
  } catch (error) {
    console.error("Error Fetching Documents:", error);
    return NextResponse.json({ message: 'Gagal mengambil data dari database' }, { status: 500 });
  }
}

// Fungsi POST: Untuk nyimpen data dokumen baru ke database
export async function POST(req) {
  try {
    const body = await req.json();
    const { codeId, title, format, field, type, accreditation, loa, publishYear, author, fileUrl } = body;

    // Pastiin tahun terbit beneran angka (validasi tipe data sesuai rikues kamu)
    const parsedYear = parseInt(publishYear, 10);
    if (isNaN(parsedYear)) {
      return NextResponse.json({ message: 'Tahun terbit harus berupa angka yang valid!' }, { status: 400 });
    }

    const newDoc = await prisma.document.create({
      data: {
        codeId,
        title,
        format,
        field,
        type,
        accreditation,
        loa,
        publishYear: parsedYear,
        author,
        fileUrl // Ini nanti isinya link string dari Google Drive
      }
    });

    return NextResponse.json({ message: 'Dokumen berhasil ditambahkan', document: newDoc }, { status: 201 });
  } catch (error) {
    // Kalo kode ID kembar, kasih tau errornya
    if (error.code === 'P2002') {
      return NextResponse.json({ message: 'Kode ID sudah digunakan!' }, { status: 400 });
    }
    console.error("Error Create Document:", error);
    return NextResponse.json({ message: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}