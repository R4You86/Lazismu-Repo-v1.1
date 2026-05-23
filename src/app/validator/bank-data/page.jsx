// src/app/validator/bank-data/page.jsx
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Database, FileText, CheckCircle, Clock, XCircle, User, LogOut, ChevronDown } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ValidatorBankData() {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [userName, setUserName] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setIsLoading(true);
        const resMe = await fetch('/api/auth/me');
        if (resMe.ok) {
          const userData = await resMe.json();
          setUserName(userData.fullName);
        }

        const resDocs = await fetch('/api/dokumen');
        if (resDocs.ok) {
          const data = await resDocs.json();
          setDocuments(data);
        }
      } catch (error) {
        console.error('Gagal tarik bank data', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllData();
  }, []);

  const handleLogout = () => {
    Swal.fire({
      title: 'Mau Keluar?',
      text: "Sesi review Anda akan diakhiri.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Logout'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        router.refresh();
      }
    });
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(search.toLowerCase()) || 
    doc.codeId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-10 font-sans border-t-4 border-green-600">
      
      {/* Header Elegan dengan Aksen Hijau */}
      <div className="bg-white border-b border-gray-200 pt-10 px-8 mb-8 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Bank Data Dokumen</h1>
              <p className="text-gray-500 font-medium mt-2">Seluruh riwayat dokumen yang masuk ke dalam repositori.</p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Badge Diubah Jadi Hijau Glow */}
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-5 py-2.5 rounded-full font-bold text-sm flex items-center gap-2 shadow-lg shadow-green-200">
                <Database size={18} /> {documents.length} Total Dokumen
              </div>

              {/* DROPDOWN PROFILE */}
              <div className="relative">
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 bg-white border border-gray-200 p-2 pr-4 rounded-xl hover:border-green-500 hover:bg-green-50 transition font-bold text-sm text-gray-700 shadow-sm"
                >
                  <div className="w-8 h-8 bg-green-700 rounded-lg flex items-center justify-center text-white">
                    <User size={18} />
                  </div>
                  <span className="hidden sm:block">{userName.split(' ')[0] || 'User'}</span>
                  <ChevronDown size={16} className={`transition-transform text-gray-400 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition font-bold"
                    >
                      <LogOut size={16} /> Logout System
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* TAB MENU NAVIGASI */}
          <div className="flex items-center gap-8 border-b border-gray-100 text-sm">
            <Link href="/validator" className="pb-4 border-b-2 border-transparent text-gray-400 hover:text-green-600 font-extrabold tracking-wide transition-colors">
              ANTREAN REVIEW
            </Link>
            <Link href="/validator/bank-data" className="pb-4 border-b-2 border-green-600 text-green-700 font-extrabold tracking-wide">
              BANK DATA DOKUMEN
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 animate-fade-in">
        {/* Bar Pencarian */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-3.5 text-green-600" size={20} />
          <input 
            type="text" 
            placeholder="Cari ID atau Judul Dokumen..." 
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none shadow-sm transition font-medium text-gray-700"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Tabel Bank Data */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-100/50 border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              {/* Header Tabel Aksen Hijau Tipis */}
              <thead className="bg-green-50/80 border-b border-green-100 uppercase text-[11px] tracking-widest text-green-800 font-extrabold">
                <tr>
                  <th className="p-5">Kode ID</th>
                  <th className="p-5">Judul Dokumen</th>
                  <th className="p-5">Kategori</th>
                  <th className="p-5">Pengunggah</th>
                  <th className="p-5">Status</th>
                  <th className="p-5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td colSpan="6" className="p-10 text-center text-green-600 font-bold animate-pulse">Menarik data dari server...</td>
                  </tr>
                ) : filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-16 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-4">
                          <Database size={32} className="text-green-600" />
                        </div>
                        <p className="font-bold text-lg text-gray-700">Data Kosong</p>
                        <p className="text-sm mt-1">Belum ada riwayat dokumen di sistem.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-green-50/40 transition group">
                      <td className="p-5 font-bold text-green-700">{doc.codeId.substring(0, 8).toUpperCase()}</td>
                      <td className="p-5 font-bold text-gray-800 truncate max-w-[250px] whitespace-normal leading-relaxed">{doc.title}</td>
                      <td className="p-5 text-gray-600 font-medium">{doc.category}</td>
                      <td className="p-5 text-gray-600 capitalize">{doc.uploader?.fullName || 'Anonim'}</td>
                      <td className="p-5">
                        {doc.status === 'APPROVED' ? (
                          <span className="bg-green-100 border border-green-200 text-green-700 px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide flex items-center gap-1.5 w-fit shadow-sm"><CheckCircle size={14}/> Disetujui</span>
                        ) : doc.status === 'PENDING' ? (
                          <span className="bg-orange-100 border border-orange-200 text-orange-700 px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide flex items-center gap-1.5 w-fit shadow-sm"><Clock size={14}/> Ditinjau</span>
                        ) : (
                          <span className="bg-red-100 border border-red-200 text-red-700 px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide flex items-center gap-1.5 w-fit shadow-sm"><XCircle size={14}/> Ditolak</span>
                        )}
                      </td>
                      <td className="p-5 flex justify-center">
                        <Link 
                          href={`/validator/${doc.id}`}
                          className="bg-green-50 border border-green-200 text-green-700 p-2.5 rounded-xl hover:bg-green-600 hover:text-white transition shadow-sm font-bold flex items-center gap-2 hover:-translate-y-0.5"
                          title="Lihat Detail"
                        >
                          <FileText size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}