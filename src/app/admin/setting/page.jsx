// src/app/admin/setting/page.jsx
'use client';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { HardDrive, CheckCircle, Archive, Plus, Server, Loader2 } from 'lucide-react';

export default function Setting() {
  const [form, setForm] = useState({ 
    emailStorage: '', 
    folderName: '', 
    folderLink: '',
    folderId: '' 
  });

  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fungsi narik data asli dari Database
  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/setting');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Gagal load data setting", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    
    Swal.fire({
      title: 'Ganti Folder Penyimpanan?',
      text: "Folder baru ini akan digunakan untuk semua unggahan dokumen selanjutnya. Folder lama akan otomatis diarsipkan.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Ya, Simpan & Aktifkan!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        Swal.showLoading();
        try {
          const res = await fetch('/api/setting', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form)
          });

          if (res.ok) {
            Swal.fire('Berhasil!', 'Penyimpanan baru telah diaktifkan.', 'success');
            setForm({ emailStorage: '', folderName: '', folderLink: '', folderId: '' });
            fetchSettings(); // Refresh UI langsung dari database
          } else {
            Swal.fire('Gagal', 'Terjadi kesalahan di server.', 'error');
          }
        } catch (error) {
          Swal.fire('Error', 'Gagal menyambung ke database.', 'error');
        }
      }
    });
  };

  const handleSetActive = (id) => {
    Swal.fire({
      title: 'Aktifkan Folder Ini?',
      text: "Folder ini akan kembali digunakan untuk menampung file upload baru dari pengguna.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      confirmButtonText: 'Ya, Aktifkan'
    }).then(async (result) => {
      if (result.isConfirmed) {
        Swal.showLoading();
        try {
          const res = await fetch('/api/setting', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
          });

          if (res.ok) {
            Swal.fire('Berhasil!', 'Folder berhasil diaktifkan kembali.', 'success');
            fetchSettings();
          }
        } catch (error) {
          Swal.fire('Error', 'Gagal mengupdate status folder.', 'error');
        }
      }
    });
  };

  return (
    <div className="pb-12 font-sans">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight flex items-center gap-3">
          <Server className="text-green-600" size={32} /> Pengaturan Penyimpanan
        </h2>
        <p className="text-gray-500 font-medium mt-2">Kelola integrasi Google Drive dan pantau riwayat kapasitas penyimpanan.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* KOLOM KIRI: FORM TAMBAH DRIVE BARU */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-extrabold border-b border-gray-100 pb-4 mb-6 text-gray-800 flex items-center gap-2">
            <Plus size={20} className="text-green-600" /> Tambah Drive Baru
          </h3>
          
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Akun (Owner)</label>
              <input 
                type="email" required placeholder="Contoh: lazismu.repo3@gmail.com"
                value={form.emailStorage}
                onChange={(e) => setForm({...form, emailStorage: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Nama Folder Utama</label>
              <input 
                type="text" required placeholder="Contoh: Lazismu_Drive_Vol3"
                value={form.folderName}
                onChange={(e) => setForm({...form, folderName: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">ID Folder Drive</label>
              <input 
                type="text" required placeholder="Contoh: 1A2b3C4d5E..."
                value={form.folderId}
                onChange={(e) => setForm({...form, folderId: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none text-sm font-medium"
              />
              <p className="text-[10px] text-gray-500 mt-1 italic">*Diambil dari URL folder Google Drive.</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Link Folder (Shareable)</label>
              <input 
                type="url" required placeholder="https://drive.google.com/..."
                value={form.folderLink}
                onChange={(e) => setForm({...form, folderLink: e.target.value})}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none text-blue-600 text-sm font-medium"
              />
            </div>
            
            <div className="pt-4">
              <button type="submit" className="w-full bg-green-700 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-green-800 transition shadow-md hover:shadow-lg">
                Aktifkan Penyimpanan Baru
              </button>
            </div>
          </form>

          <div className="mt-6 p-4 bg-orange-50 rounded-xl border border-orange-100">
            <p className="text-xs text-orange-800 font-medium leading-relaxed">
              <strong>💡 Tips: </strong> Jika Drive lama penuh, buat folder di akun baru, lalu <b>Bagikan (Share)</b> folder tersebut ke email API pertama sebagai Editor.
            </p>
          </div>
        </div>

        {/* KOLOM KANAN: RIWAYAT PENYIMPANAN */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-extrabold text-gray-800 flex items-center gap-2">
                <HardDrive size={20} className="text-gray-500" /> Riwayat Penyimpanan (Drive)
              </h3>
            </div>
            
            <div className="p-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Loader2 className="animate-spin mb-3 text-green-500" size={32} />
                  <p className="font-bold">Memuat data dari database...</p>
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-12 text-gray-400 font-bold border-2 border-dashed border-gray-200 rounded-xl">
                  Belum ada folder penyimpanan yang didaftarkan.
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item) => (
                    <div key={item.id} className={`p-5 rounded-2xl border-2 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${item.isActive ? 'border-green-500 bg-green-50/30' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                      
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl flex-shrink-0 ${item.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                          {item.isActive ? <CheckCircle size={24} /> : <Archive size={24} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-extrabold text-gray-900">{item.folderName}</h4>
                            {item.isActive ? (
                              <span className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Aktif</span>
                            ) : (
                              <span className="bg-gray-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Penuh / Arsip</span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 font-medium">{item.emailStorage}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Ditambahkan: {new Date(item.createdAt).toLocaleDateString('id-ID')}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 md:text-right">
                        <a href={item.folderLink} target="_blank" rel="noopener noreferrer" className={`text-sm font-bold px-4 py-2 rounded-lg transition inline-block text-center ${item.isActive ? 'bg-white text-green-700 border border-green-200 hover:bg-green-100' : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'}`}>
                          Buka Folder
                        </a>
                        
                        {/* TOMBOL MENGAKTIFKAN FOLDER LAMA */}
                        {!item.isActive && (
                          <button 
                            onClick={() => handleSetActive(item.id)}
                            className="text-sm font-bold px-4 py-2 rounded-lg transition inline-block text-center bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-600 hover:text-white"
                          >
                            Jadikan Aktif
                          </button>
                        )}
                      </div>
                      
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}