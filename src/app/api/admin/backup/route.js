// src/app/api/admin/backup/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import JSZip from 'jszip';

export async function GET(req) {
  try {
    // 1. Tarik semua data dari seluruh tabel yang ada di skema database
    const users = await prisma.user.findMany();
    const employees = await prisma.employee.findMany();
    const documents = await prisma.document.findMany();
    const settings = await prisma.setting.findMany();

    // 2. Bikin bungkus ZIP baru
    const zip = new JSZip();

    // 3. Masukin data-data tadi jadi file JSON ke dalem folder di ZIP
    const folderData = zip.folder("Database_Lazismu_Backup");
    folderData.file("users.json", JSON.stringify(users, null, 2));
    folderData.file("employees.json", JSON.stringify(employees, null, 2));
    folderData.file("documents.json", JSON.stringify(documents, null, 2));
    folderData.file("settings.json", JSON.stringify(settings, null, 2));

    // 4. Proses kompresi file ZIP jadi Buffer (Binary)
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    // 5. Bikin nama file berdasarkan tanggal hari ini
    const date = new Date().toISOString().split('T')[0];
    const filename = `Backup-Lazismu-${date}.zip`;

    // 6. Kirim file ZIP ke browser biar otomatis ter-download
    return new NextResponse(zipBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error("Gagal melakukan proses backup:", error);
    return NextResponse.json({ message: 'Gagal melakukan backup server' }, { status: 500 });
  }
}