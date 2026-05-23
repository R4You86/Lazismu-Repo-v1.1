// src/app/kategori/jenis/page.jsx
'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ChevronRight, FileText } from 'lucide-react';

export default function KategoriJenis() {
  const [typeCounts, setTypeCounts] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const filterTipe = [
    { kategori: 'Laporan Penelitian', items: ['Skripsi', 'Tesis', 'Disertasi'] },
    { kategori: 'Artikel Publikasi', items: ['Artikel Ilmiah', 'Prosiding / Seminar', 'Buku / Book Chapter'] },
    { kategori: 'Laporan Magang', items: ['Magang Kampus', 'Magang Sekolah', 'Magang Mandiri'] }
  ];

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch('/api/dokumen?status=APPROVED');
        if (res.ok) {
          const data = await res.json();
          const counts = {};
          data.forEach(doc => {
            const subCat = doc.subCategory || 'Lainnya';
            counts[subCat] = (counts[subCat] || 0) + 1;
          });
          setTypeCounts(counts);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocs();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-grow pt-[100px] pb-20 max-w-5xl mx-auto w-full px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-3">
            <FileText className="text-green-600" size={32} /> Jenis Dokumen
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Temukan riset dan publikasi berdasarkan spesifikasi jenis dokumen.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-gray-400 font-bold animate-pulse">Menghitung dokumen...</div>
        ) : (
          <div className="space-y-6">
            {filterTipe.map((grup, i) => (
              <div key={i} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-bold text-green-700 mb-5 border-b border-gray-100 pb-3">{grup.kategori}</h2>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {grup.items.map((item, j) => (
                    <li key={j}>
                      <Link href={`/latest?jenis=${encodeURIComponent(item)}`} className="flex flex-col p-5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-green-50 hover:border-green-200 transition group h-full justify-between gap-4">
                        <span className="font-bold text-gray-700 group-hover:text-green-700">{item}</span>
                        <div className="flex items-center justify-between w-full">
                          <span className="bg-white px-3 py-1 rounded-lg text-xs font-bold border border-gray-200 text-gray-500">
                            {typeCounts[item] || 0} Dokumen
                          </span>
                          <ChevronRight size={18} className="text-gray-300 group-hover:text-green-600 transition" />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </main>
            <Footer />
    </div>
  );
}