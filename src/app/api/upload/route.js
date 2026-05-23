// src/app/api/upload/route.js
import { NextResponse } from 'next/server';
import { uploadFileToDrive } from '@/lib/google-drive';
import { Readable } from 'stream';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file'); // File PDF dari frontend
    const fileName = formData.get('fileName');

    if (!file) {
      return NextResponse.json({ message: 'File tidak ditemukan' }, { status: 400 });
    }

    // Konversi file ke Stream agar bisa dibaca Google Drive API
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const stream = Readable.from(buffer);

    // 1. Lempar ke Google Drive
    const driveResponse = await uploadFileToDrive(stream, fileName || file.name, file.type);

    // 2. Return link-nya biar bisa diproses lanjut ke simpan database Document
    return NextResponse.json({ 
      message: 'Upload Berhasil', 
      fileId: driveResponse.fileId, 
      link: driveResponse.link 
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: 'Error Server saat upload', error: error.message }, { status: 500 });
  }
}