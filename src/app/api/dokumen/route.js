// src/app/api/dokumen/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import jwt from 'jsonwebtoken';

// -------------------------------------------------------------
// POST: Simpan Dokumen Baru (Dari Halaman Unggah)
// -------------------------------------------------------------
export async function POST(req) {
  try {
    // 1. Cek Token User (Wajib Login buat unggah)
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ message: 'Akses ditolak!' }, { status: 401 });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || '0d2cfad7f0a8c82999e9ff9cbb88e02550bf81126b717d5acc75466f803bc7e36ee6ffd55c038cdd79ebbc3c6f13379fa4975ac91d84e14bc91b0439fd5805ec');

    // 2. Tangkap semua data payload dari frontend
    const body = await req.json();

    // 3. Simpan ke database dengan mapping schema terbaru
    const newDoc = await prisma.document.create({
      data: {
        // --- METADATA DASAR ---
        category: body.kategori,
        subCategory: body.subCategory, // Skripsi, Tesis, dll
        title: body.judul,
        authors: body.penulis || [],
        keywords: body.kataKunci || [],

        // --- DATA AKADEMIK & INSTANSI ---
        jenjang: body.jenjang,
        programStudi: body.programStudi,
        prodiSlug: body.prodiSlug,
        identitasPenulis: body.nim || body.nik, 
        dosenPembimbing: body.dosenPembimbing,
        pembimbingLapangan: body.pembimbingLapangan,
        tempatPenelitian: body.tempatPenelitian,

        // --- PUBLIKASI & KORESPONDENSI ---
        namaAfiliator: body.namaAfiliator,
        afiliasi: body.afiliasi,
        emailKorespondensi: body.emailKorespondensi,
        journalName: body.journalName,
        accreditation: body.accreditation || "Non-Sinta",
        publisher: body.penerbit,

        // --- TANGGAL & ABSTRAK ---
        publishDate: body.publishDate ? new Date(body.publishDate) : null,
        approvalDate: body.approvalDate ? new Date(body.approvalDate) : null,
        
        abstract: body.abstract || body.abstrak || "Abstrak tidak tersedia", 
        
        proofLink: body.proofLink,
        directLinkFullText: body.directLinkFullText,

        // --- DATA INTERNAL LAZISMU ---
        latarBelakang: body.latarBelakang,
        rumusanMasalah: body.rumusanMasalah,
        teori: body.teori,
        metode: body.metode,
        solusi: body.solusi,
        rangkumanHasil: body.rangkumanHasil,

        // --- FILE & STATUS ---
        fileData: body.fileNames, // Objek JSON dari Google Drive
        status: 'PENDING', // Pastikan default-nya PENDING
        uploaderId: decoded.id
      }
    });

    return NextResponse.json(newDoc, { status: 201 });
  } catch (error) {
    console.error("Error POST Dokumen:", error);
    return NextResponse.json({ message: 'Gagal menyimpan dokumen', error: error.message }, { status: 500 });
  }
}

// -------------------------------------------------------------
// GET: Ambil Semua Data Dokumen (Untuk Halaman Latest/Admin)
// -------------------------------------------------------------
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit')) || 20;
    
    // PERBAIKAN: Tangkap parameter status dari URL frontend
    const status = searchParams.get('status'); 

    // Siapkan wadah filter untuk Prisma
    const whereCondition = {};
    if (status) {
      whereCondition.status = status; // Kunci! Hanya ambil dokumen dengan status yang diminta
    }

    const documents = await prisma.document.findMany({
      where: whereCondition, // Terapkan filter di sini
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        uploader: {
          select: { fullName: true }
        }
      }
    });

    return NextResponse.json(documents, { status: 200 });
  } catch (error) {
    console.error("Error GET Dokumen:", error);
    return NextResponse.json({ message: 'Gagal mengambil data' }, { status: 500 });
  }
}