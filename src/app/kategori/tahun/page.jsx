// src/app/kategori/tahun/page.jsx
'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ChevronRight, Calendar } from 'lucide-react';

export default function KategoriTahun() {
  const [yearCounts, setYearCounts] = useState({});
  const [displayYears, setDisplayYears] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch('/api/dokumen?status=APPROVED');
        if (res.ok) {
          const data = await res.json();
          
          const counts = {};
          data.forEach(doc => {
            const year = new Date(doc.createdAt).getFullYear().toString();
            counts[year] = (counts[year] || 0) + 1;
          });
          setYearCounts(counts);

          // Array tahun bawaan
          let baseYears = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
          
          // Cek kalau ada tahun di atas 10 dokumen, tambahin otomatis
          Object.keys(counts).forEach(y => {
            const parsedYear = parseInt(y);
            if (counts[y] > 10 && !baseYears.includes(parsedYear)) {
              baseYears.push(parsedYear);
            }
          });
          
          // Urutkan menurun
          baseYears.sort((a, b) => b - a);
          setDisplayYears(baseYears);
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
      <main className="flex-grow pt-[100px] pb-20 max-w-4xl mx-auto w-full px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-3">
            <Calendar className="text-orange-500" size={32} /> Tahun Publikasi
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Pilih tahun untuk melihat dokumen yang dipublikasikan pada periode tersebut.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-gray-400 font-bold animate-pulse">Menghitung dokumen...</div>
        ) : (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-200">
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayYears.map(year => (
                <li key={year}>
                  <Link href={`/latest?tahun=${year}`} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-green-50 hover:border-green-200 hover:text-green-700 transition group">
                    <span className="font-bold text-gray-700 group-hover:text-green-700">Tahun {year}</span>
                    <div className="flex items-center gap-3">
                      <span className="bg-white px-3 py-1 rounded-lg text-sm font-bold border border-gray-200 text-gray-500">
                        {yearCounts[year] || 0} Dokumen
                      </span>
                      <ChevronRight size={18} className="text-gray-400 group-hover:text-green-600 transition" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
           <Footer />
    </div>
  );
}