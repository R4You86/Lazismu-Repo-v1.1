// src/app/admin/setting/page.js
'use client';
import { useState } from 'react';
import Swal from 'sweetalert2';

export default function Setting() {
  const [form, setForm] = useState({ emailStorage: 'lazismu.repo@gmail.com', folderName: 'Lazismu_Repository_Drive', folderLink: 'https://drive.google.com/drive/folders/xxx' });

  const handleSave = (e) => {
    e.preventDefault();
    Swal.fire('Tersimpan!', 'Pengaturan penyimpanan berhasil diperbarui.', 'success');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Pengaturan Penyimpanan</h2>
      
      <div className="bg-white rounded-xl shadow-sm border p-8 max-w-2xl">
        <h3 className="text-lg font-bold border-b pb-4 mb-6 text-gray-700">Google Drive Storage Settings</h3>
        
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Akun Penyimpanan</label>
            <input 
              type="email" required
              value={form.emailStorage}
              onChange={(e) => setForm({...form, emailStorage: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Folder Utama</label>
            <input 
              type="text" required
              value={form.folderName}
              onChange={(e) => setForm({...form, folderName: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Link Folder (Shareable Link)</label>
            <input 
              type="url" required
              value={form.folderLink}
              onChange={(e) => setForm({...form, folderLink: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none text-blue-600"
            />
          </div>
          
          <div className="pt-4">
            <button type="submit" className="bg-blue-800 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-900 transition">
              Simpan Perubahan
            </button>
            <p className="text-xs text-gray-500 mt-3">
              *Catatan: Menambah link penyimpanan baru berguna jika folder sebelumnya sudah penuh (kapasitas masif).
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}