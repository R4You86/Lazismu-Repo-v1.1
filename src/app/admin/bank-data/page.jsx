// src/app/admin/bank-data/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { Search, Filter, FileText, Trash2, X, CheckCircle, Clock } from 'lucide-react';
import Swal from 'sweetalert2';
import Link from 'next/link';

export default function BankData() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  
  // State buat nyimpen nilai filter
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  const [showFilter, setShowFilter] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Tarik data ASLI dari database
  const fetchDocuments = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/dokumen');
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch (error) {
      console.error('Gagal tarik data dokumen', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Fungsi hapus data dengan SweetAlert2 & Konfirmasi
  const handleDelete = (idDokumen) => {
    Swal.fire({
      title: 'Hapus Dokumen?',
      text: "Dokumen ini akan dihapus permanen dari database!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Ya, Hapus!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await fetch(`/api/dokumen/${idDokumen}`, { 
          method: 'DELETE' 
        });
        
        if (res.ok) {
          Swal.fire('Terhapus!', 'Dokumen udah hilang dari database.', 'success');
          setDocuments(documents.filter(doc => doc.id !== idDokumen));
        } else {
          Swal.fire('Gagal!', 'Terjadi kesalahan saat menghapus.', 'error');
        }
      }
    });
  };

  // Logika pencarian & filter gabungan
  const filteredDocs = documents.filter(doc => {
    const matchSearch = doc.title.toLowerCase().includes(search.toLowerCase()) || 
                        doc.codeId.toLowerCase().includes(search.toLowerCase());
    
    const matchCategory = filterCategory === '' || doc.category === filterCategory;
    const matchStatus = filterStatus === '' || doc.status === filterStatus;

    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div className="pb-10">
      <h2 className="text-3xl font-extrabold mb-2 text-gray-800 tracking-tight">Bank Data Dokumen</h2>
      <p className="text-gray-500 mb-8 font-medium">Manajemen seluruh dokumen repositori yang masuk ke sistem.</p>

      {/* Bar Pencarian & Tombol Filter */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Cari berdasarkan Kode ID atau Judul Dokumen..." 
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setShowFilter(true)}
          className="bg-green-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-green-800 transition shadow-sm font-bold"
        >
          <Filter size={20} /> Filter Data
        </button>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 border-b uppercase text-[11px] tracking-widest text-gray-500 font-bold">
              <tr>
                <th className="p-5">Kode ID</th>
                <th className="p-5">Judul Dokumen</th>
                <th className="p-5">Kategori</th>
                <th className="p-5">Institusi / Instansi</th>
                <th className="p-5">Tanggal Dibuat</th>
                <th className="p-5">Pengunggah</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="p-10 text-center text-gray-400 font-bold animate-pulse">Menarik data dari database...</td>
                </tr>
              ) : filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-10 text-center text-gray-400 font-medium">Belum ada dokumen yang sesuai dengan filter/pencarian.</td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-green-50/50 transition">
                    <td className="p-5 font-bold text-gray-600">{doc.codeId.substring(0, 8).toUpperCase()}</td>
                    <td className="p-5 font-bold text-gray-800 truncate max-w-[250px] whitespace-normal leading-relaxed">{doc.title}</td>
                    <td className="p-5 text-gray-600 font-medium">{doc.category}</td>
                    <td className="p-5 text-gray-600 truncate max-w-[150px]">
                      {doc.publisher || doc.campusName || doc.tempatPenelitian || doc.journalName || '-'}
                    </td>
                    <td className="p-5 text-gray-600">
                      {new Date(doc.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="p-5 text-gray-600 font-medium capitalize">
                      {doc.uploader?.fullName || 'Anonim'}
                    </td>
                    <td className="p-5">
                      {doc.status === 'APPROVED' ? (
                        <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1 w-fit"><CheckCircle size={12}/> Disetujui</span>
                      ) : doc.status === 'PENDING' ? (
                        <span className="bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1 w-fit"><Clock size={12}/> Ditinjau</span>
                      ) : (
                        <span className="bg-red-100 text-red-700 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1 w-fit">Ditolak</span>
                      )}
                    </td>
                    <td className="p-5 flex gap-2 justify-center">
                      {/* PERBAIKAN: Sekarang lurus masuk ke halaman Review Validator */}
                      <Link href={`/validator/${doc.id}`} className="bg-blue-50 text-blue-600 p-2.5 rounded-lg hover:bg-blue-600 hover:text-white transition shadow-sm inline-flex items-center" title="Review Dokumen">
                        <FileText size={18} />
                      </Link>
                      <button onClick={() => handleDelete(doc.id)} className="bg-red-50 text-red-600 p-2.5 rounded-lg hover:bg-red-600 hover:text-white transition shadow-sm" title="Hapus Permanen">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Popup Filter */}
      {showFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md relative">
            <button onClick={() => setShowFilter(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 bg-gray-50 p-1.5 rounded-full transition">
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">Filter Data</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-700">Kategori Dokumen</label>
                <select 
                  className="w-full border border-gray-200 bg-gray-50 rounded-xl p-3 outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="">Semua Kategori</option>
                  <option value="Laporan Penelitian">Laporan Penelitian</option>
                  <option value="Artikel Publikasi">Artikel Publikasi</option>
                  <option value="Laporan Magang">Laporan Magang</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-700">Status</label>
                <select 
                  className="w-full border border-gray-200 bg-gray-50 rounded-xl p-3 outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="">Semua Status</option>
                  <option value="PENDING">Sedang Ditinjau</option>
                  <option value="APPROVED">Disetujui</option>
                  <option value="REJECTED">Ditolak</option>
                </select>
              </div>
              
              <button 
                onClick={() => setShowFilter(false)} 
                className="w-full bg-green-700 text-white font-bold py-3.5 rounded-xl mt-4 hover:bg-green-800 transition shadow-lg hover:shadow-green-200 active:scale-95"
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