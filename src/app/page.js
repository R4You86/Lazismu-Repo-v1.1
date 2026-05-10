// src/app/page.jsx
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  const stats = [
    { label: 'Jumlah Konten', value: '150+', color: 'text-blue-600' },
    { label: 'Jumlah Akses', value: '12K', color: 'text-green-600' },
    { label: 'Pengguna Login', value: '300', color: 'text-orange-600' },
    { label: 'Unduhan', value: '5K', color: 'text-purple-600' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      
      {/* 1. BAGIAN NAVBAR */}
      <Navbar />

      {/* 2. BAGIAN BODY (Tambahin pt-24 biar ga ketutupan Navbar fixed) */}
      <main className="flex-grow flex flex-col items-center justify-center p-8 pt-32 pb-16">
        <div className="text-center max-w-3xl mb-14">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
            Selamat Datang di <br/>
            <span className="text-green-600">Repository Lazismu Banyumas</span>
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Pusat pangkalan data, jurnal, dan dokumen resmi dari Lazismu Banyumas. 
            Akses berbagai informasi dan temuan riset dengan mudah, cepat, dan terpercaya untuk kemajuan umat.
          </p>
        </div>

        {/* Statistik Website */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition text-center hover:-translate-y-1 transform duration-200">
              <h3 className={`text-4xl font-bold mb-2 ${stat.color}`}>{stat.value}</h3>
              <p className="text-gray-500 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </main>

      {/* 3. BAGIAN FOOTER (Versi Tipis & Rapat) */}
      <footer className="bg-green-900 text-white pt-8 pb-4 px-8 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start border-b border-green-700 pb-5 mb-4 gap-6">
          
          {/* Info Kiri */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center font-bold text-xs">LZ</div>
              <span className="font-bold text-xl tracking-wide">Lazismu Banyumas</span>
            </div>
            {/* Teks dibikin lebih kecil dan jarak dipersempit */}
            <div className="space-y-1 text-green-100 text-sm">
              <p>📍 Jl. Contoh Alamat No. 123, Purwokerto, Banyumas</p>
              <p>📞 0812-XXXX-XXXX | 📧 info@lazismubanyumas.org | 📸 @lazismubanyumas</p>
            </div>
          </div>

          {/* Link Internal Kanan */}
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-base text-orange-400">Tautan Cepat</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1 max-w-[250px]">
              <Link href="/" className="text-sm text-green-100 hover:text-white hover:underline transition">Beranda</Link>
              <Link href="#kategori" className="text-sm text-green-100 hover:text-white hover:underline transition">Kategori</Link>
              <Link href="/login" className="text-sm text-green-100 hover:text-white hover:underline transition">Login</Link>
              <Link href="/register" className="text-sm text-green-100 hover:text-white hover:underline transition">Register</Link>
            </div>
          </div>
        </div>

        {/* Hak Cipta */}
        <div className="text-center text-sm text-white mt-4">
          © {new Date().getFullYear()} Lazismu Banyumas. Hak Cipta Dilindungi. <br/>
          <span className="text-xs text-white">Dikembangkan untuk kemaslahatan umat.</span>
        </div>
      </footer>
      
    </div>
  );
}

