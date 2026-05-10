// src/app/admin/bank-data/page.js
'use client';
import { useState, useEffect } from 'react';
import { Search, Filter, FileText, Trash2, X } from 'lucide-react';
import Swal from 'sweetalert2';

export default function BankData() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  // State untuk nyimpen nilai filter
  const [filters, setFilters] = useState({
    format: '', field: '', type: '', accreditation: '', publishYear: ''
  });

  // Simulasi fetch data (nanti disambungin ke API)
  useEffect(() => {
    // Data dummy sementara buat ngetes tampilan
    setDocuments([
      { id: '1', codeId: 'DOC-001', title: 'Pemberdayaan Zakat', format: 'Jurnal', field: 'Economic', type: 'Nasional', accreditation: 'Sinta 2', loa: 'LOA-123', publishYear: 2024, uploadDate: '2026-05-01', author: 'Ahmad Dahlan' }
    ]);
  }, []);

  // Fungsi hapus data dengan SweetAlert2
  const handleDelete = (id) => {
    Swal.fire({
      title: 'Yakin mau hapus data ini?',
      text: "Data dokumen akan hilang dari database!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#8b0000', // Merah gelap
      cancelButtonColor: '#gray',
      confirmButtonText: 'Ya, Hapus!'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire('Terhapus!', 'Data dokumen berhasil dihapus.', 'success');
        // Nanti disini panggil API Delete
      }
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Bank Data Dokumen</h2>

      {/* Bar Pencarian & Tombol Filter */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Cari berdasarkan Kode ID, LOA, atau Judul..." 
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setShowFilter(true)}
          className="bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-800 transition"
        >
          <Filter size={20} /> Filter
        </button>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Kode ID</th>
              <th className="p-4 font-semibold text-gray-600">Judul</th>
              <th className="p-4 font-semibold text-gray-600">Format</th>
              <th className="p-4 font-semibold text-gray-600">Bidang</th>
              <th className="p-4 font-semibold text-gray-600">Jenis</th>
              <th className="p-4 font-semibold text-gray-600">Akreditasi</th>
              <th className="p-4 font-semibold text-gray-600">LOA</th>
              <th className="p-4 font-semibold text-gray-600">Tahun</th>
              <th className="p-4 font-semibold text-gray-600">Tgl Upload</th>
              <th className="p-4 font-semibold text-gray-600">Penulis</th>
              <th className="p-4 font-semibold text-gray-600 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{doc.codeId}</td>
                <td className="p-4 font-medium text-gray-800 truncate max-w-[200px]">{doc.title}</td>
                <td className="p-4">{doc.format}</td>
                <td className="p-4">{doc.field}</td>
                <td className="p-4">{doc.type}</td>
                <td className="p-4">{doc.accreditation}</td>
                <td className="p-4">{doc.loa}</td>
                <td className="p-4">{doc.publishYear}</td>
                <td className="p-4">{doc.uploadDate}</td>
                <td className="p-4">{doc.author}</td>
                <td className="p-4 flex gap-2 justify-center">
                  {/* Tombol Review (Biru Gelap) */}
                  <button className="bg-[#1e3a8a] text-white p-2 rounded hover:bg-blue-900 transition" title="Review">
                    <FileText size={16} />
                  </button>
                  {/* Tombol Delete (Merah) */}
                  <button onClick={() => handleDelete(doc.id)} className="bg-red-600 text-white p-2 rounded hover:bg-red-700 transition" title="Hapus">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Popup Filter */}
      {showFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative">
            <button onClick={() => setShowFilter(false)} className="absolute top-4 right-4 text-gray-500 hover:text-red-500">
              <X size={24} />
            </button>
            <h3 className="text-xl font-bold mb-4 text-gray-800">Filter Data</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-1 text-gray-600">Format Dokumen</label>
                <select className="w-full border rounded p-2 outline-none focus:border-green-500">
                  <option value="">Semua Format</option>
                  <option value="Jurnal">Jurnal</option>
                  <option value="Artikel Ilmiah">Artikel Ilmiah</option>
                  <option value="E-Book">E-Book</option>
                  <option value="Skripsi">Skripsi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-600">Bidang (Field)</label>
                <input type="text" placeholder="Contoh: Social, Economic..." className="w-full border rounded p-2 outline-none focus:border-green-500"/>
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-600">Jenis</label>
                <select className="w-full border rounded p-2 outline-none focus:border-green-500">
                  <option value="">Semua Jenis</option>
                  <option value="Nasional">Nasional</option>
                  <option value="Internasional">Internasional</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-600">Akreditasi</label>
                <input type="text" placeholder="Contoh: Sinta 1, Sinta 2..." className="w-full border rounded p-2 outline-none focus:border-green-500"/>
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-600">Tahun Terbit (Hanya Angka)</label>
                {/* Validasi angka bawaan HTML */}
                <input type="number" placeholder="Contoh: 2024" className="w-full border rounded p-2 outline-none focus:border-green-500"/>
              </div>
              
              <button 
                onClick={() => setShowFilter(false)} 
                className="w-full bg-green-700 text-white font-bold py-2 rounded mt-2 hover:bg-green-800"
              >
                Terapkan Filter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}