// src/app/latest/page.jsx
'use client';
import { useState, useEffect, Suspense } from 'react';
import { User, FileText, ChevronRight, Calendar, Bookmark, Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar'; 
import Footer from '@/components/Footer';

function LatestContent() {
  const searchParams = useSearchParams();

  const [docs, setDocs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Ambil state dari URL kalau ada, kalau nggak kosongin
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedTipe, setSelectedTipe] = useState(searchParams.get('jenis') ? [searchParams.get('jenis')] : []);
  const [selectedTahun, setSelectedTahun] = useState(searchParams.get('tahun') ? [searchParams.get('tahun')] : []);
  const [selectedSinta, setSelectedSinta] = useState(searchParams.get('akreditasi') ? [searchParams.get('akreditasi')] : []);
  
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [selectedKeyword, setSelectedKeyword] = useState([]);
  
  const filterSinta = ['Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Non-Sinta'];
  
  const filterTipe = [
    { kategori: 'Laporan Penelitian', items: ['Skripsi', 'Tesis', 'Disertasi'] },
    { kategori: 'Artikel Publikasi', items: ['Artikel Ilmiah', 'Prosiding / Seminar', 'Buku / Book Chapter'] },
    { kategori: 'Laporan Magang', items: ['Magang Kampus', 'Magang Sekolah', 'Magang Mandiri'] }
  ];
  const filterTahun = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019'];
  
  const initialKeywords = ['zakat', 'ekonomi', 'hibah', 'qurban', 'pendidikan', 'sosial', 'teknologi', 'kesehatan'];
  const [filterKataKunci, setFilterKataKunci] = useState(initialKeywords);

  // Efek biar kalau URL berubah dari Navbar, statenya ikut berubah
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch('/api/dokumen?status=APPROVED');
        if (res.ok) {
          const data = await res.json();
          setDocs(data);

          const keywordCounts = {};
          data.forEach(doc => {
            if (doc.keywords && Array.isArray(doc.keywords)) {
              doc.keywords.forEach(k => {
                const lowerK = k.toLowerCase().trim();
                keywordCounts[lowerK] = (keywordCounts[lowerK] || 0) + 1;
              });
            }
          });

          const frequentKeywords = Object.keys(keywordCounts).filter(k => keywordCounts[k] > 10);
          const mergedKeywords = [...new Set([...initialKeywords, ...frequentKeywords])];
          setFilterKataKunci(mergedKeywords);
        }
      } catch (error) {
        console.error("Gagal tarik data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const handleToggleFilter = (item, state, setState) => {
    setState(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const filteredDocs = docs.filter(doc => {
    const matchStatus = doc.status === 'APPROVED';

    const matchSearch = search === '' || 
      doc.title.toLowerCase().includes(search.toLowerCase()) || 
      doc.authors?.some(a => a.toLowerCase().includes(search.toLowerCase()));

    const matchTipe = selectedTipe.length === 0 || selectedTipe.includes(doc.subCategory);

    const docYearInt = new Date(doc.createdAt).getFullYear();
    const docYearStr = docYearInt.toString();
    const matchTahunCheckbox = selectedTahun.length === 0 || selectedTahun.includes(docYearStr);
    
    let matchTahunRange = true;
    if (yearFrom !== '' && yearTo !== '') {
      const minYear = Math.min(parseInt(yearFrom), parseInt(yearTo));
      const maxYear = Math.max(parseInt(yearFrom), parseInt(yearTo));
      matchTahunRange = docYearInt >= minYear && docYearInt <= maxYear;
    } else if (yearFrom !== '') {
      matchTahunRange = docYearInt >= parseInt(yearFrom);
    } else if (yearTo !== '') {
      matchTahunRange = docYearInt <= parseInt(yearTo);
    }
    const matchTahun = matchTahunCheckbox && matchTahunRange;

    const matchSinta = selectedSinta.length === 0 || selectedSinta.includes(doc.accreditation);

    const matchKeyword = selectedKeyword.length === 0 || doc.keywords?.some(k => selectedKeyword.includes(k));

    return matchStatus && matchSearch && matchTipe && matchTahun && matchSinta && matchKeyword;
  });

  const getDisplayDate = (doc) => {
    const dateString = doc.publishDate || doc.approvalDate || doc.createdAt;
    return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-[72px] w-full">
        <div className="relative bg-gradient-to-r from-green-900 to-green-700 px-6 md:px-12 lg:px-20 py-8 text-white overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 w-full">
          <div className="absolute top-[-50%] right-[10%] w-96 h-96 bg-orange-400 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-start">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Dokumen Repositori</h1>
            <p className="text-green-100 text-sm md:text-base max-w-xl">Telusuri ribuan laporan, artikel, dan riset dari pangkalan data Lazismu Banyumas.</p>
          </div>
          <div className="relative z-10 w-full md:w-[400px]">
            <input 
              type="text" 
              placeholder="Cari judul, penulis..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-800 bg-white shadow-lg focus:ring-4 focus:ring-orange-500/50 outline-none text-sm font-bold placeholder-gray-400 transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500" size={22} />
          </div>
        </div>

        <div className="px-6 md:px-12 lg:px-20 py-10 w-full flex flex-col lg:flex-row gap-8 items-start">
          <aside className="w-full lg:w-[320px] flex-shrink-0 bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 p-6 flex items-center gap-3">
              <Filter className="text-orange-500" size={24} />
              <h2 className="text-xl font-extrabold text-gray-800">Saring Pencarian</h2>
            </div>

            <div className="p-6 space-y-8">
              <div>
                <h3 className="font-bold text-gray-900 mb-4 text-base">Tipe Dokumen</h3>
                <div className="space-y-6">
                  {filterTipe.map((grup, i) => (
                    <div key={i} className="space-y-3">
                      <h4 className="text-sm font-bold text-green-700 bg-green-50 px-3 py-1.5 rounded-lg inline-block border border-green-100">{grup.kategori}</h4>
                      <div className="space-y-2.5 pl-2">
                        {grup.items.map((item, j) => (
                          <label key={j} className="flex items-center gap-3 cursor-pointer group">
                            <input type="checkbox" checked={selectedTipe.includes(item)} onChange={() => handleToggleFilter(item, selectedTipe, setSelectedTipe)} className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer" />
                            <span className="text-sm text-gray-600 group-hover:text-gray-900 font-medium">{item}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <hr className="border-gray-100" />

              <div>
                <h3 className="font-bold text-gray-900 mb-4 text-base">Tahun Publikasi</h3>
                <div className="space-y-2.5 pl-2 mb-5">
                  {filterTahun.map((tahun, i) => (
                    <label key={i} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" checked={selectedTahun.includes(tahun)} onChange={() => handleToggleFilter(tahun, selectedTahun, setSelectedTahun)} className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer" />
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 font-medium">{tahun}</span>
                    </label>
                  ))}
                </div>

                <div className="flex items-center gap-2 pl-2">
                  <input 
                    type="number" 
                    placeholder="Dari thn" 
                    value={yearFrom}
                    onChange={(e) => setYearFrom(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500 font-medium text-gray-700 bg-gray-50 hover:bg-white transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-gray-400 font-bold">-</span>
                  <input 
                    type="number" 
                    placeholder="Sampai thn" 
                    value={yearTo}
                    onChange={(e) => setYearTo(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500 font-medium text-gray-700 bg-gray-50 hover:bg-white transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              <hr className="border-gray-100" />

              <div>
                <h3 className="font-bold text-gray-900 mb-4 text-base">Akreditasi SINTA</h3>
                <div className="space-y-2.5 pl-2">
                  {filterSinta.map((sinta, i) => (
                    <label key={i} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" checked={selectedSinta.includes(sinta)} onChange={() => handleToggleFilter(sinta, selectedSinta, setSelectedSinta)} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 font-medium">{sinta}</span>
                    </label>
                  ))}
                </div>
              </div>

              <hr className="border-gray-100" />

              <div>
                <h3 className="font-bold text-gray-900 mb-4 text-base">Kata Kunci Populer</h3>
                <div className="flex flex-wrap gap-2">
                  {filterKataKunci.map((key, i) => (
                    <label key={i} className="cursor-pointer">
                      <input type="checkbox" className="peer sr-only" checked={selectedKeyword.includes(key)} onChange={() => handleToggleFilter(key, selectedKeyword, setSelectedKeyword)} />
                      <span className="inline-block px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-xl peer-checked:bg-orange-100 peer-checked:text-orange-700 peer-checked:border-orange-300 border border-transparent transition-all hover:bg-gray-200 capitalize">
                        #{key}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1 w-full space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-sm font-bold text-gray-600">Menampilkan <span className="text-green-700 font-extrabold">{filteredDocs.length}</span> hasil dokumen</p>
            </div>

            {isLoading ? (
              <div className="text-center py-20 text-gray-500 font-bold animate-pulse">Memuat data dari server...</div>
            ) : filteredDocs.length === 0 ? (
              <div className="text-center py-20 text-gray-500 font-bold bg-white rounded-3xl border border-gray-200">Tidak ada dokumen yang sesuai dengan filter.</div>
            ) : (
              filteredDocs.map((doc) => (
                <div key={doc.id} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-200 hover:shadow-xl hover:border-green-300 transition-all duration-300 group flex flex-col md:flex-row md:items-center justify-between gap-8 relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-green-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="flex-1 space-y-4">
                    
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="bg-orange-100 text-orange-800 px-4 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 border border-orange-200">
                        <Bookmark size={14} /> {doc.category}
                      </span>
                      
                      {(doc.subCategory || doc.jenjang) && (
                        <span className="bg-green-50 text-green-700 px-4 py-1.5 rounded-xl text-xs font-extrabold border border-green-200">
                          {doc.subCategory || doc.jenjang}
                        </span>
                      )}

                      {doc.programStudi && (
                        <span className="bg-purple-50 text-purple-700 px-4 py-1.5 rounded-xl text-xs font-extrabold border border-purple-200">
                          {doc.programStudi}
                        </span>
                      )}
                      
                      {doc.category?.includes('Artikel') && doc.accreditation && (
                        <span className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-xl text-xs font-extrabold border border-blue-200">
                          {doc.accreditation}
                        </span>
                      )}
                    </div>
                    
                    <Link href={`/document/${doc.id}`} className="block text-2xl font-extrabold text-gray-900 group-hover:text-green-700 transition-colors line-clamp-2 leading-tight">
                      {doc.title}
                    </Link>
                    
                    <p className="text-gray-500 line-clamp-2 leading-relaxed text-sm font-medium">
                      {doc.abstract}
                    </p>

                    <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-gray-500 font-bold">
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        <User size={16} className="text-gray-400" /> {doc.authors?.join(', ') || 'Anonim'}
                      </div>
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        <Calendar size={16} className="text-gray-400" /> 
                        {getDisplayDate(doc)}
                      </div>
                    </div>
                  </div>

                  <div className="md:w-auto w-full flex-shrink-0">
                    <Link href={`/document/${doc.id}`} className="flex items-center justify-center gap-2 text-green-700 font-bold bg-green-50 border border-green-200 px-6 py-4 rounded-2xl hover:bg-green-600 hover:text-white transition-all w-full md:w-auto shadow-sm hover:shadow-md group-hover:-translate-y-1">
                      <FileText size={20} /> Baca Detail <ChevronRight size={18} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// WAJIB: Bungkus dengan Suspense karena pakai useSearchParams
export default function LatestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-gray-500">Memuat Repositori...</div>}>
      <LatestContent />
    </Suspense>
  );
}