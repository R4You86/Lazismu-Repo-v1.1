// src/app/admin/backup/page.jsx
'use client';
import { useState } from 'react';
import { DatabaseBackup } from 'lucide-react';
import Swal from 'sweetalert2';

export default function BackupData() {
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleBackup = async () => {
    setIsBackingUp(true);
    
    // Munculin loading SweetAlert biar user tau proses lagi jalan
    Swal.fire({
      title: 'Memulai Proses Backup...',
      html: 'Sedang menarik data dari database dan mengkompresinya ke ZIP. Mohon tunggu bentar ya bosku.',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      // Tembak API backup lokal yang kemarin terbukti lancar
      const res = await fetch('/api/admin/backup', {
        method: 'GET',
      });

      if (!res.ok) throw new Error('Gagal mendownload data backup');

      // Konversi data response menjadi file blob beneran
      const blob = await res.blob();
      
      // Bikin trigger download otomatis di browser
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Setting nama file zip-nya pakai tanggal hari ini
      const date = new Date().toISOString().split('T')[0];
      a.download = `Backup-Database-Lazismu-${date}.zip`;
      
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      Swal.fire('Sukses!', 'Database berhasil dibackup. File ZIP otomatis terunduh ke perangkat Anda!', 'success');
    } catch (error) {
      Swal.fire('Error!', 'Yah, gagal melakukan backup data. Coba lagi nanti ya.', 'error');
      console.error(error);
    } finally {
      setIsBackingUp(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[70vh] px-4">
      <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100 text-center max-w-lg w-full animate-fade-in">
        <div className="w-24 h-24 bg-green-50 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-100">
          <DatabaseBackup size={48} />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-800 mb-4">Backup Sistem</h2>
        <p className="text-gray-500 mb-8 font-medium leading-relaxed">
          Fitur ini akan mengamankan seluruh data dokumen dan database yang ada di Repositori Lazismu dan mengkompresinya ke dalam format ZIP secara lokal ke laptop Anda.
        </p>
        
        <button 
          onClick={handleBackup} 
          disabled={isBackingUp}
          className={`w-full text-white font-extrabold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 ${isBackingUp ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-green-700 hover:bg-green-800 hover:-translate-y-1 hover:shadow-green-200'}`}
        >
          {isBackingUp ? (
            <>
               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
               Memproses Backup...
            </>
          ) : 'Mulai Backup Sekarang'}
        </button>
      </div>
    </div>
  );
}