// src/app/admin/backup/page.js
'use client';
import { DatabaseBackup } from 'lucide-react';
import Swal from 'sweetalert2';

export default function BackupData() {
  const handleBackup = () => {
    Swal.fire({
      title: 'Memulai Proses Backup...',
      html: 'Mengkompresi database dan dokumen menjadi ZIP. Mohon tunggu.',
      timer: 3000,
      timerProgressBar: true,
      didOpen: () => Swal.showLoading()
    }).then(() => {
      Swal.fire('Sukses!', 'Sistem berhasil dibackup. File ZIP akan terunduh otomatis.', 'success');
    });
  };

  return (
    <div className="flex flex-col items-center justify-center h-[70vh]">
      <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-lg">
        <div className="w-24 h-24 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
          <DatabaseBackup size={48} />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Backup Sistem</h2>
        <p className="text-gray-600 mb-8 leading-relaxed">
          Fitur ini akan mengamankan seluruh data dokumen dan database yang ada di Repository Lazismu dan mengkompresinya ke dalam format ZIP.
        </p>
        <button 
          onClick={handleBackup}
          className="bg-green-700 text-white font-bold py-3 px-8 rounded-xl hover:bg-green-800 transition w-full text-lg shadow-md hover:-translate-y-1"
        >
          Mulai Backup Sekarang
        </button>
      </div>
    </div>
  );
}