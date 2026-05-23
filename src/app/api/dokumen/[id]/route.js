// src/app/api/dokumen/[id]/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import { google } from 'googleapis';
import { moveFilesToActiveFolder, deleteFilesFromDrive } from '@/lib/google-drive';

// -------------------------------------------------------------
// GET: Ambil detail satu dokumen berdasarkan ID
// -------------------------------------------------------------
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const doc = await prisma.document.findUnique({
      where: { id },
      include: { uploader: { select: { fullName: true } } }
    });
    if (!doc) return NextResponse.json({ message: 'Dokumen tidak ditemukan' }, { status: 404 });
    return NextResponse.json(doc, { status: 200 });
  } catch (error) {
    console.error("Error Get Dokumen By ID:", error);
    return NextResponse.json({ message: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// -------------------------------------------------------------
// PATCH: Update status dokumen (Approve / Reject)
// -------------------------------------------------------------
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const token = req.cookies.get('token')?.value;

    if (!token) return NextResponse.json({ message: 'Akses ditolak!' }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || '0d2cfad7f0a8c82999e9ff9cbb88e02550bf81126b717d5acc75466f803bc7e36ee6ffd55c038cdd79ebbc3c6f13379fa4975ac91d84e14bc91b0439fd5805ec');

    if (decoded.role !== 'ADMIN' && decoded.role !== 'VALIDATOR') {
      return NextResponse.json({ message: 'Anda tidak punya akses kurasi!' }, { status: 403 });
    }

    const { status, rejectReason } = await req.json();

    // Ambil dokumen + fileData sebelum update
    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc) return NextResponse.json({ message: 'Dokumen tidak ditemukan' }, { status: 404 });

    // Pastikan dokumen masih PENDING sebelum diproses
    if (doc.status !== 'PENDING') {
      return NextResponse.json({ message: `Dokumen sudah pernah di-${doc.status}, tidak bisa diproses ulang.` }, { status: 409 });
    }

    // =========================================================
    // LOGIKA UTAMA: Proses file di Drive sesuai keputusan
    // =========================================================
    if (status === 'APPROVED') {
      // Pindahkan file dari folder pending ke folder publik + buka akses
      if (doc.fileData) {
        await moveFilesToActiveFolder(doc.fileData);
      }
    } else if (status === 'REJECTED') {
      // Hapus semua file dari Drive — user lihat rejectReason di profil mereka
      if (doc.fileData) {
        await deleteFilesFromDrive(doc.fileData);
      }
    }

    // Update status di database
    const updatedDoc = await prisma.document.update({
      where: { id },
      data: {
        status,
        rejectReason: status === 'REJECTED' ? rejectReason : null,
      }
    });

    return NextResponse.json(
      { message: `Dokumen berhasil di-${status}`, data: updatedDoc },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error Update Status:", error);
    return NextResponse.json({ message: 'Gagal mengupdate status dokumen', error: error.message }, { status: 500 });
  }
}

// -------------------------------------------------------------
// DELETE: Hapus Dokumen Permanen dari Database & Google Drive
// -------------------------------------------------------------
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const token = req.cookies.get('token')?.value;

    if (!token) return NextResponse.json({ message: 'Akses ditolak!' }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || '0d2cfad7f0a8c82999e9ff9cbb88e02550bf81126b717d5acc75466f803bc7e36ee6ffd55c038cdd79ebbc3c6f13379fa4975ac91d84e14bc91b0439fd5805ec');

    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc) return NextResponse.json({ message: 'Dokumen tidak ditemukan' }, { status: 404 });

    if (doc.uploaderId !== decoded.id && decoded.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Anda tidak berhak menghapus dokumen ini!' }, { status: 403 });
    }

    // Hapus file dari Drive (baik yang di folder pending maupun publik)
    if (doc.fileData) {
      await deleteFilesFromDrive(doc.fileData);
    }

    // Hapus dari database
    await prisma.document.delete({ where: { id } });

    return NextResponse.json(
      { message: 'Dokumen beserta file fisiknya berhasil dihapus permanen' },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error Delete Dokumen:", error);
    return NextResponse.json({ message: 'Gagal menghapus dokumen dari server' }, { status: 500 });
  }
}