// src/app/validator/page.jsx
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Clock, CheckCircle, XCircle, User, LogOut, ChevronDown, FileText } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ValidatorDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('antrean');
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [validatorName, setValidatorName] = useState('Memuat...');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Ambil data profil yang lagi login
        const resAuth = await fetch('/api/auth/me');
        if (resAuth.ok) {
          const userData = await resAuth.json();
          // Ambil nama depan aja biar nggak kepanjangan di tombol pojok
          const namaPanggilan = userData.fullName ? userData.fullName.split(' ')[0] : 'Validator';
          setValidatorName(namaPanggilan);
        } else {
          router.push('/login');
        }

        // 2. Ambil semua dokumen
        const resDocs = await fetch('/api/dokumen?limit=100'); // Tarik agak banyakan
        if (resDocs.ok) {
          const docsData = await resDocs.json();
          setDocuments(docsData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [router]);

  // LOGIKA PEMISAH DOKUMEN BERDASARKAN STATUS
  const antreanDocs = documents.filter(doc => doc.status === 'PENDING');
  const bankDataDocs = documents.filter(doc => doc.status !== 'PENDING'); // APPROVED / REJECTED

  // Tentukan data mana yang mau ditampilin berdasarkan tab aktif
  const displayedDocs = activeTab === 'antrean' ? antreanDocs : bankDataDocs;

  // Fitur Search
  const filteredDocs = displayedDocs.filter(doc =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.codeId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => {
    Swal.fire({
      title: 'Akhiri Sesi?',
      text: "Anda akan keluar dari Ruang Validator.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      confirmButtonText: 'Ya, Logout'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/');
        router.refresh();
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      
      {/* HEADER / NAVBAR ATAS */}
      <header className="bg-white border-b border-gray-200 px-8 py-5 flex justify-between items-center sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Ruang Validasi Dokumen</h1>
          <p className="text-sm text-gray-500 mt-1">Selamat bekerja, <span className="font-bold text-green-700">{validatorName}</span>!</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Badge Jumlah Antrean */}
          <div className="bg-green-600 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-sm">
            <Clock size={16} /> {antreanDocs.length} Antrean
          </div>

          {/* Profil Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 border border-gray-200 bg-white hover:bg-gray-50 px-4 py-2 rounded-full transition"
            >
              <div className="bg-green-100 text-green-700 p-1 rounded-full"><User size={16} /></div>
              <span className="font-bold text-sm text-gray-700">{validatorName}</span>
              <ChevronDown size={16} className="text-gray-400" />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg py-2 z-30 animate-fade-in">
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut size={16} /> Keluar (Logout)
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* TABS NAVIGATION */}
      <div className="px-8 border-b border-gray-200 bg-white flex gap-8">
        <button 
          onClick={() => setActiveTab('antrean')}
          className={`py-4 font-bold text-sm border-b-4 transition-colors ${activeTab === 'antrean' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
          ANTREAN VALIDASI
        </button>
        <button 
          onClick={() => setActiveTab('bank')}
          className={`py-4 font-bold text-sm border-b-4 transition-colors ${activeTab === 'bank' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
        >
          BANK DATA DOKUMEN
        </button>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="p-8 max-w-7xl mx-auto">
        
        {/* Search Bar */}
        <div className="bg-white border border-gray-200 rounded-2xl p-2 mb-6 flex items-center shadow-sm">
          <div className="pl-4 text-gray-400"><Search size={20} /></div>
          <input 
            type="text" 
            placeholder="Cari ID atau Judul Dokumen..." 
            className="w-full py-3 px-4 outline-none text-sm font-medium text-gray-700 bg-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Tabel Data */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-green-50/50 border-b border-gray-200 text-xs text-green-800 font-extrabold uppercase tracking-wider">
                  <th className="p-5 whitespace-nowrap">KODE ID</th>
                  <th className="p-5 w-1/3">JUDUL DOKUMEN</th>
                  <th className="p-5">KATEGORI</th>
                  <th className="p-5">PENGUNGGAH</th>
                  <th className="p-5">TGL PENGAJUAN</th>
                  {activeTab === 'bank' && <th className="p-5">STATUS</th>}
                  <th className="p-5 text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={activeTab === 'bank' ? 7 : 6} className="p-10 text-center text-gray-400">
                      <FileText size={40} className="mx-auto mb-3 text-gray-300" />
                      <p className="font-bold">Tidak ada dokumen ditemukan.</p>
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="p-5 text-sm font-bold text-green-700 uppercase">
                        {doc.codeId.substring(0, 8)}
                      </td>
                      <td className="p-5">
                        <p className="text-sm font-bold text-gray-800 line-clamp-2 leading-snug">{doc.title}</p>
                      </td>
                      <td className="p-5">
                        <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-md border border-gray-200">
                          {doc.category}
                        </span>
                      </td>
                      <td className="p-5 text-sm font-medium text-gray-600 uppercase">
                        {doc.uploader?.fullName || 'Anonim'}
                      </td>
                      <td className="p-5 text-sm font-medium text-gray-500">
                        {new Date(doc.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </td>
                      
                      {/* Kalau di tab bank, tampilin badge statusnya */}
                      {activeTab === 'bank' && (
                        <td className="p-5">
                          {doc.status === 'APPROVED' ? (
                            <span className="flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-md">
                              <CheckCircle size={14} /> Disetujui
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-md">
                              <XCircle size={14} /> Ditolak
                            </span>
                          )}
                        </td>
                      )}

                      <td className="p-5 text-right">
                        <Link 
                          href={`/validator/${doc.id}`}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                            activeTab === 'antrean' 
                            ? 'bg-green-600 text-white hover:bg-green-700 hover:-translate-y-0.5' 
                            : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {activeTab === 'antrean' ? 'Validasi >' : 'Detail'}
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}