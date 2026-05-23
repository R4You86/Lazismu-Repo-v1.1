// src/app/kategori/akreditasi/page.jsx
'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ChevronRight, Award } from 'lucide-react';

export default function KategoriAkreditasi() {
  const [sintaCounts, setSintaCounts] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const filterSinta = ['Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Non-Sinta'];

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await fetch('/api/dokumen?status=APPROVED');
        if (res.ok) {
          const data = await res.json();
          const counts = {};
          data.forEach(doc => {
            const sinta = doc.accreditation || 'Non-Sinta';
            counts[sinta] = (counts[sinta] || 0) + 1;
          });
          setSintaCounts(counts);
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
            <Award className="text-blue-500" size={32} /> Akreditasi SINTA
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Saring artikel ilmiah berdasarkan standar akreditasi jurnal nasional.</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-gray-400 font-bold animate-pulse">Menghitung dokumen...</div>
        ) : (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-200">
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterSinta.map((sinta, i) => (
                <li key={i}>
                  <Link href={`/latest?akreditasi=${encodeURIComponent(sinta)}`} className="flex flex-col p-5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-blue-50 hover:border-blue-200 transition group h-full justify-between gap-4">
                    <span className="font-bold text-gray-700 group-hover:text-blue-700">{sinta}</span>
                    <div className="flex items-center justify-between w-full">
                      <span className="bg-white px-3 py-1 rounded-lg text-xs font-bold border border-gray-200 text-gray-500">
                        {sintaCounts[sinta] || 0} Dokumen
                      </span>
                      <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition" />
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