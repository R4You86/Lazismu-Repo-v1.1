// src/app/unggah/page.jsx
'use client';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { BookOpen, FileText, Briefcase, ArrowRight, Sparkles } from 'lucide-react';

export default function UnggahHub() {
  const categories = [
    {
      title: 'Laporan Penelitian',
      badge: 'Akademik',
      desc: 'Skripsi, Tesis, Disertasi, atau Laporan Tugas Akhir Mahasiswa.',
      icon: <BookOpen size={36} className="text-blue-600 group-hover:scale-110 transition-transform duration-300" />,
      link: '/unggah/penelitian',
      themeText: 'text-blue-600',
      themeBg: 'bg-blue-50',
      themeBorder: 'hover:border-blue-400',
      themeShadow: 'hover:shadow-blue-100',
      btnGradient: 'bg-gradient-to-r from-blue-600 to-blue-500'
    },
    {
      title: 'Artikel Publikasi',
      badge: 'Publikasi',
      desc: 'Jurnal, Prosiding, atau Karya Tulis Ilmiah yang telah dipublikasikan.',
      icon: <FileText size={36} className="text-orange-600 group-hover:scale-110 transition-transform duration-300" />,
      link: '/unggah/artikel',
      themeText: 'text-orange-600',
      themeBg: 'bg-orange-50',
      themeBorder: 'hover:border-orange-400',
      themeShadow: 'hover:shadow-orange-100',
      btnGradient: 'bg-gradient-to-r from-orange-600 to-orange-500'
    },
    {
      title: 'Laporan Magang',
      badge: 'Praktik Lapangan',
      desc: 'Laporan Praktik Kerja Lapangan (PKL) atau Magang Industri.',
      icon: <Briefcase size={36} className="text-green-600 group-hover:scale-110 transition-transform duration-300" />,
      link: '/unggah/magang',
      themeText: 'text-green-600',
      themeBg: 'bg-green-50',
      themeBorder: 'hover:border-green-400',
      themeShadow: 'hover:shadow-green-100',
      btnGradient: 'bg-gradient-to-r from-green-600 to-green-500'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative overflow-hidden">
      <Navbar />

      {/* --- EFEK BACKGROUND AURORA BLUR --- */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-green-300/30 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-orange-200/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
      <div className="absolute top-40 left-0 w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <main className="flex-grow pt-[100px] pb-20 w-full flex items-center justify-center px-6 relative z-10">
        <div className="max-w-6xl w-full">
          
          {/* HEADER SECTION */}
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-sm text-sm font-bold text-gray-600 mb-6">
              <Sparkles size={16} className="text-orange-500" /> Repositori Digital Lazismu
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
              Pilih Kategori <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-400">Dokumen</span>
            </h1>
            <p className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
              Tentukan jenis arsip yang ingin Anda unggah untuk memudahkan proses indeksasi dan pencarian di pangkalan data kami.
            </p>
          </div>

          {/* GRID CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((cat, index) => (
              <Link 
                href={cat.link} 
                key={index} 
                className={`group bg-white/80 backdrop-blur-xl border border-gray-200 rounded-[2rem] p-8 transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl ${cat.themeBorder} ${cat.themeShadow} relative overflow-hidden flex flex-col h-full`}
              >
                {/* Dekorasi Sudut */}
                <div className={`absolute -top-10 -right-10 w-32 h-32 ${cat.themeBg} rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500`}></div>

                {/* Badge */}
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className={`w-20 h-20 ${cat.themeBg} rounded-2xl flex items-center justify-center shadow-sm border border-white`}>
                    {cat.icon}
                  </div>
                  <span className="bg-gray-100 text-gray-500 text-xs font-extrabold px-3 py-1.5 rounded-lg uppercase tracking-wider">
                    {cat.badge}
                  </span>
                </div>

                {/* Konten Teks */}
                <div className="relative z-10 flex-grow">
                  <h2 className="text-2xl font-extrabold text-gray-800 mb-3 group-hover:text-gray-900 transition-colors">{cat.title}</h2>
                  <p className="text-gray-500 text-sm leading-relaxed mb-8">
                    {cat.desc}
                  </p>
                </div>

                {/* Tombol Lanjut (Muncul Penuh Saat Hover) */}
                <div className="relative z-10 mt-auto pt-6 border-t border-gray-100">
                  <div className="flex items-center justify-between text-gray-400 group-hover:text-gray-800 font-bold text-sm transition-colors">
                    <span>Mulai Unggah</span>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 group-hover:w-14 ${cat.themeBg} group-hover:${cat.btnGradient} group-hover:text-white`}>
                      <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>

              </Link>
            ))}
          </div>

        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
      `}} />
    </div>
  );
}