// src/lib/google-drive.js
import { google } from 'googleapis';
import { Readable } from 'stream';
import prisma from './prisma';

const getOAuthClient = () => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'https://developers.google.com/oauthplayground'
  );
  oauth2Client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return oauth2Client;
};

const getDriveClient = () => google.drive({ version: 'v3', auth: getOAuthClient() });

// Konversi semua tipe input jadi Node.js Readable stream
const toReadableStream = async (input) => {
  if (input instanceof Readable) return input;
  if (input instanceof Blob || (typeof input === 'object' && typeof input.arrayBuffer === 'function')) {
    return Readable.from(Buffer.from(await input.arrayBuffer()));
  }
  if (Buffer.isBuffer(input)) return Readable.from(input);
  if (input instanceof ArrayBuffer || ArrayBuffer.isView(input)) return Readable.from(Buffer.from(input));
  if (typeof input === 'string') {
    return Readable.from(Buffer.from(input.replace(/^data:[^;]+;base64,/, ''), 'base64'));
  }
  throw new Error(`Tipe file tidak didukung: ${typeof input}`);
};

// Helper: ekstrak Drive File ID dari link
const extractFileId = (link) => {
  if (!link) return null;
  const matchD = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (matchD) return matchD[1];
  const matchId = link.match(/id=([a-zA-Z0-9_-]+)/);
  return matchId ? matchId[1] : null;
};

// Helper: kumpulkan semua fileId dari struktur fileData
const extractAllFileIds = (fileData) => {
  if (!fileData || typeof fileData !== 'object') return [];
  const fileIds = [];
  const staticKeys = ['cover', 'bab1', 'bab2', 'dafpus', 'fullTextInternal'];

  for (const key of staticKeys) {
    const fileObj = fileData[key];
    if (fileObj?.link) {
      const id = extractFileId(fileObj.link);
      if (id) fileIds.push(id);
    }
  }

  // Handle array publikasi (Laporan Magang)
  if (Array.isArray(fileData.publikasi)) {
    for (const pub of fileData.publikasi) {
      if (pub?.link) {
        const id = extractFileId(pub.link);
        if (id) fileIds.push(id);
      }
    }
  }

  return fileIds;
};

// ============================================================
// 1. UPLOAD KE FOLDER PENDING (Dipanggil saat user unggah)
// ============================================================
export const uploadFileToDrive = async (fileInput, fileName, mimeType) => {
  // Wajib ada GOOGLE_PENDING_FOLDER_ID di .env
  const pendingFolderId = process.env.GOOGLE_PENDING_FOLDER_ID;
  if (!pendingFolderId) {
    throw new Error('GOOGLE_PENDING_FOLDER_ID belum diatur di .env — buat folder "Pending Review" di Drive lalu isi ID-nya.');
  }

  const drive = getDriveClient();
  const fileStream = await toReadableStream(fileInput);

  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [pendingFolderId],
    },
    media: { mimeType, body: fileStream },
    fields: 'id, webViewLink, size',
  });

  const uploadedFileId = response.data.id;
  if (!uploadedFileId) throw new Error('Upload gagal: Drive tidak mengembalikan File ID.');

  // File pending TIDAK dibuka aksesnya (private) — belum diapprove
  const fileSize = parseInt(response.data.size || '0');
  if (fileSize === 0) {
    await drive.files.delete({ fileId: uploadedFileId }).catch(() => {});
    throw new Error(`File "${fileName}" ter-upload kosong (0 bytes).`);
  }

  console.log(`[PENDING] Upload: ${fileName} (${fileSize} bytes) → folder pending`);

  return {
    fileId: uploadedFileId,
    link: response.data.webViewLink,
    size: fileSize,
  };
};

// ============================================================
// 2. PINDAHKAN FILE KE FOLDER PUBLIK (Dipanggil saat APPROVED)
// ============================================================
export const moveFilesToActiveFolder = async (fileData) => {
  const pendingFolderId = process.env.GOOGLE_PENDING_FOLDER_ID;
  if (!pendingFolderId) throw new Error('GOOGLE_PENDING_FOLDER_ID belum diatur di .env');

  // Ambil folder aktif (publik) dari database
  const activeSetting = await prisma.setting.findFirst({ where: { isActive: true } });
  if (!activeSetting?.folderId) throw new Error('Folder publik aktif belum diatur di database (tabel Setting).');

  const drive = getDriveClient();
  const fileIds = extractAllFileIds(fileData);

  for (const fileId of fileIds) {
    try {
      // Pindahkan dari pending ke folder publik
      await drive.files.update({
        fileId,
        addParents: activeSetting.folderId,
        removeParents: pendingFolderId,
        fields: 'id, parents',
      });

      // Sekarang baru buka akses publik (viewer)
      await drive.permissions.create({
        fileId,
        requestBody: { role: 'reader', type: 'anyone' },
      });

      console.log(`[APPROVED] File ${fileId} dipindah ke folder publik & dibuka aksesnya.`);
    } catch (err) {
      // Log tapi jangan stop proses — file mungkin sudah dipindah sebelumnya
      console.warn(`[Peringatan] Gagal pindah file ${fileId}:`, err.message);
    }
  }
};

// ============================================================
// 3. HAPUS SEMUA FILE DARI DRIVE (Dipanggil saat REJECTED)
// ============================================================
export const deleteFilesFromDrive = async (fileData) => {
  const drive = getDriveClient();
  const fileIds = extractAllFileIds(fileData);

  for (const fileId of fileIds) {
    try {
      await drive.files.delete({ fileId });
      console.log(`[REJECTED] File ${fileId} dihapus dari Drive.`);
    } catch (err) {
      // Abaikan error "file not found" — mungkin sudah terhapus sebelumnya
      console.warn(`[Peringatan] Gagal hapus file ${fileId}:`, err.message);
    }
  }
};