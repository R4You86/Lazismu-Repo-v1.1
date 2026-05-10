// src/app/latest/page.jsx
import { Clock, User, FileText, ChevronRight, Calendar } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar'; // <-- IMPORT NAVBAR DI SINI

export default function LatestPage() {
  // Data Dummy biar kebayang bentukannya nanti pas dicolok ke database
  const latestDocs = [
    {
      id: 'DOC-001',
      title: 'Analisis Sentimen Masyarakat Terhadap Penyaluran Zakat Menggunakan Metode Naive Bayes',
      author: 'Ahmad Dahlan',
      type: 'Skripsi',
      date: '3 Mei 2026',
      bidang: 'Teknologi Informasi',
      desc: 'Penelitian ini bertujuan untuk menganalisis sentimen dari data Twitter mengenai efektivitas penyaluran zakat oleh lembaga filantropi...'
    },
    {
      id: 'DOC-002',
      title: 'Sistem Informasi Geografis Pemetaan Mustahiq Berbasis Web di Banyumas',
      author: 'Siti Aminah',
      type: 'Artikel Ilmiah',
      date: '1 Mei 2026',
      bidang: 'Sistem Informasi',
      desc: 'Pemetaan lokasi mustahiq menggunakan QGIS dan integrasi Next.js untuk memudahkan amil dalam menyalurkan bantuan secara tepat sasaran.'
    },
    {
      id: 'DOC-003',
      title: 'Optimalisasi Algoritma K-Means untuk Pengelompokan Data Donatur Lazismu',
      author: 'Budi Santoso',
      type: 'Skripsi',
      date: '28 April 2026',
      bidang: 'Ilmu Komputer',
      desc: 'Penerapan data mining untuk mengetahui pola donasi dari para muzakki sehingga mempermudah strategi marketing.'
    }
  ];

 return (
    // Tambahin pt-20 (padding-top) biar kontennya gak ketutupan navbar yang fixed
    <div className="min-h-screen bg-gray-50 flex flex-col">
      
      {/* PANGGIL NAVBAR DI SINI */}
      <Navbar />

      <div className="flex-grow pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4">
          
          <div className="mb-10">
            <div className="flex items-center gap-2 text-green-600 mb-2 font-bold uppercase tracking-wider text-sm">
              <Clock size={18} /> Pembaruan Terkini
            </div>
            <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">Dokumen Terbaru</h1>
            <p className="text-gray-500 mt-2 text-lg">Kumpulan skripsi dan artikel ilmiah terbaru yang baru saja diunggah ke repositori.</p>
          </div>

          <div className="space-y-6">
            {latestDocs.map((doc) => (
              <div key={doc.id} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                        {doc.type}
                      </span>
                      <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
                        {doc.bidang}
                      </span>
                    </div>
                    
                    <Link href={`/document/${doc.id}`} className="text-2xl font-bold text-gray-800 group-hover:text-green-600 transition-colors line-clamp-2 leading-tight">
                      {doc.title}
                    </Link>
                    
                    <p className="text-gray-500 mt-3 line-clamp-2 leading-relaxed text-sm">
                      {doc.desc}
                    </p>

                    <div className="flex items-center gap-6 mt-5 text-sm text-gray-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <User size={16} className="text-gray-400" /> {doc.author}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar size={16} className="text-gray-400" /> {doc.date}
                      </div>
                    </div>
                  </div>

                  <div className="md:ml-6 mt-4 md:mt-0 flex items-center">
                    <Link href={`/document/${doc.id}`} className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-5 py-3 rounded-xl hover:bg-green-600 hover:text-white transition-all w-full justify-center md:w-auto">
                      <FileText size={18} /> Baca Detail <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button className="bg-white border-2 border-gray-200 text-gray-600 px-8 py-3 rounded-xl font-bold hover:border-green-600 hover:text-green-600 transition">
              Tampilkan Lebih Banyak
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}