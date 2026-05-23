// app/page.jsx
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer'; // 👈 INI CARA MANGGILNYA BOSKU

// 1. FUNGSI UNTUK MENGAMBIL DATA REAL DARI BACKEND/API
async function getStatistik() {
  try {
    // Kalau API backend kamu udah siap, kodenya tinggal di-uncomment:
    // const res = await fetch('http://localhost:3000/api/statistik', { cache: 'no-store' });
    // if (!res.ok) throw new Error('Gagal ambil data');
    // return res.json();

    // Sementara kita mock (simulasikan) data return dari database-nya di sini:
    return [
      { label: 'Jumlah Konten', value: '150+', color: 'text-blue-600' },
      { label: 'Jumlah Akses', value: '12K', color: 'text-green-600' },
      { label: 'Pengguna Login', value: '300', color: 'text-orange-600' },
      { label: 'Unduhan', value: '5K', color: 'text-purple-600' }
    ];
  } catch (error) {
    console.error("Error fetching stats:", error);
    return []; // Return array kosong biar webnya nggak nge-crash kalau API mati
  }
}

// 2. UBAH KOMPONEN JADI ASYNC BIAR BISA NUNGGU DATA (AWAIT)
export default async function Home() {
  // Panggil data asli dari fungsi di atas
  const stats = await getStatistik();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      
      {/* 1. BAGIAN NAVBAR */}
      <Navbar />

      {/* 2. BAGIAN BODY (Tambahin pt-24 biar ga ketutupan Navbar fixed) */}
      <main className="flex-grow flex flex-col items-center justify-center p-8 pt-32 pb-16">
        <div className="text-center max-w-3xl mb-14">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
            Selamat Datang di <br/>
            <div className="tracking-tight flex justify-center gap-4">
              <span className="text-green-700">Repositori</span>
              <span className="text-orange-400">Lazismu Banyumas</span>
            </div>
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Pusat pangkalan data, artikel, dan dokumen resmi dari Lazismu Banyumas. 
            Akses berbagai informasi dan temuan riset dengan mudah, cepat, dan terpercaya untuk kemajuan umat.
          </p>
        </div>

        {/* Statistik Website (Sekarang Datanya Dinamis) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition text-center hover:-translate-y-1 transform duration-200">
              <h3 className={`text-4xl font-bold mb-2 ${stat.color}`}>{stat.value}</h3>
              <p className="text-gray-500 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </main>

      {/* 3. BAGIAN FOOTER */}
      <Footer />
      
    </div>
  );
}