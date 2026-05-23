// src/app/api/admin/karyawan/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// GET: Ambil semua data karyawan
export async function GET() {
  try {
    const karyawan = await prisma.employee.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(karyawan, { status: 200 });
  } catch (error) {
    console.error("Error Fetching Karyawan:", error);
    return NextResponse.json({ message: 'Gagal mengambil data' }, { status: 500 });
  }
}

// POST: Tambah karyawan baru dengan validasi duplikasi
export async function POST(req) {
  try {
    const { fullName, email, phone, password, role } = await req.json();

    // --- SATPAM 1: Cek panjang nomor HP ---
    if (phone.length < 9) {
      return NextResponse.json({ message: 'Gagal: Nomor HP minimal 9 angka!' }, { status: 400 });
    }

    // 1. Cek duplikasi (Nama, Email, atau Phone)
    const existingKaryawan = await prisma.employee.findFirst({
      where: {
        OR: [
          { email: email },
          { phone: phone },
          { fullName: fullName.toUpperCase() }
        ]
      }
    });

    if (existingKaryawan) {
      let field = "Data";
      if (existingKaryawan.email === email) field = "Email";
      else if (existingKaryawan.phone === phone) field = "Nomor Telepon";
      else if (existingKaryawan.fullName === fullName.toUpperCase()) field = "Nama Lengkap";
      
      return NextResponse.json({ message: `${field} sudah terdaftar di sistem!` }, { status: 400 });
    }

    // 2. Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Simpan ke database
    const newKaryawan = await prisma.employee.create({
      data: {
        fullName: fullName.toUpperCase(),
        email,
        phone,
        password: hashedPassword,
        role
      }
    });

    return NextResponse.json(newKaryawan, { status: 201 });
  } catch (error) {
    console.error("Error Create Karyawan:", error);
    return NextResponse.json({ message: 'Gagal menambah karyawan' }, { status: 500 });
  }
}

// PUT: Update data karyawan
export async function PUT(req) {
  try {
    const { id, fullName, email, phone, password, role } = await req.json();

    // --- SATPAM 1: Cek panjang nomor HP ---
    if (phone.length < 9) {
      return NextResponse.json({ message: 'Gagal: Nomor HP minimal 9 angka!' }, { status: 400 });
    }

    // 1. Ambil data lama untuk perbandingan
    const currentData = await prisma.employee.findUnique({
      where: { id: id }
    });

    if (!currentData) {
      return NextResponse.json({ message: 'Karyawan tidak ditemukan!' }, { status: 404 });
    }

    // 2. Cek apakah ada perubahan nyata (termasuk password)
    const isSame = 
      currentData.fullName === fullName.toUpperCase() &&
      currentData.email === email &&
      currentData.phone === phone &&
      currentData.role === role &&
      (!password || password.trim() === "");

    if (isSame) {
      return NextResponse.json({ message: 'Tidak ada perubahan data yang dideteksi.' }, { status: 400 });
    }

    // 3. Cek apakah ada orang LAIN yang pakai data ini
    const duplicateCheck = await prisma.employee.findFirst({
      where: {
        OR: [
          { email: email },
          { phone: phone },
          { fullName: fullName.toUpperCase() }
        ],
        NOT: { id: id } // Kecualikan user yang sedang diedit
      }
    });

    if (duplicateCheck) {
      return NextResponse.json({ message: 'Nama, Email, atau Nomor HP sudah digunakan oleh karyawan lain!' }, { status: 400 });
    }

    // 4. Siapkan data update
    const updateData = {
      fullName: fullName.toUpperCase(),
      email,
      phone,
      role
    };

    // 5. Jika password diisi (tidak kosong), maka update passwordnya
    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updated = await prisma.employee.update({
      where: { id: id },
      data: updateData
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error Update Karyawan:", error);
    return NextResponse.json({ message: 'Gagal memperbarui data' }, { status: 500 });
  }
}

// DELETE: Cabut akses karyawan
export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await prisma.employee.delete({ where: { id: id } });
  return NextResponse.json({ message: 'Akses dicabut' }, { status: 200 });
}