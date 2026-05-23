// src/app/register/page.jsx

'use client';
import Link from 'next/link';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react'; 

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '', phone: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // --- SATPAM FRONTEND ---
    // 1. Cek panjang nomor telepon
    if (form.phone.length < 9) {
      return Swal.fire('Nomor Tidak Valid', 'Nomor HP/WA minimal harus 9 angka!', 'warning');
    }
    
    // 2. Cek kecocokan password
    if (form.password !== form.confirm) {
      return Swal.fire('Oops!', 'Password dan Konfirmasi Password tidak cocok!', 'error');
    }
    
    setIsLoading(true);
    
    try {
      const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          confirm: form.confirm 
            })
          });
      const data = await res.json();
      
      if (!res.ok) {
        Swal.fire('Gagal!', data.message || 'Terjadi kesalahan saat mendaftar.', 'error');
      } else {
        Swal.fire({
          icon: 'success', 
          title: 'Registrasi Berhasil!', 
          text: 'Silakan verifikasi email Anda untuk melanjutkan.', 
          confirmButtonColor: '#15803d'
        }).then(() => router.push(`/verify?email=${form.email}`));
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-white">
      
      {/* =========================================
        KIRI: BACKGROUND IMAGE (55%)
        =========================================
      */}
      <div 
        className="hidden lg:flex lg:w-[55%] relative bg-cover bg-center"
        style={{ backgroundImage: "url('/backgroundlazismu.webp')" }} 
      >
        <div className="absolute inset-0 bg-gradient-to-t from-green-900/90 via-green-900/40 to-transparent"></div>
        
        <div className="relative z-10 flex flex-col justify-end p-16 text-white w-full h-full">
          <h1 className="text-4xl font-extrabold mb-4 leading-tight tracking-tight">
            Bergabung dengan<br/>Repositori Lazismu
          </h1>
          <p className="text-lg text-green-50 max-w-md font-medium leading-relaxed">
            Daftarkan diri Anda untuk mulai mengunggah, mencari, dan mengakses pangkalan data serta arsip digital secara mudah.
          </p>
        </div>
      </div>

      {/* =========================================
        KANAN: FORM REGISTER (45%)
        =========================================
      */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center relative p-8 md:p-12 overflow-y-auto max-h-screen custom-scrollbar">
        
        <Link href="/" className="absolute top-8 left-8 text-gray-500 hover:text-green-700 transition flex items-center gap-2 text-sm font-bold bg-gray-50 hover:bg-gray-100 px-5 py-2.5 rounded-full border border-gray-200">
          <ArrowLeft size={16} /> Kembali
        </Link>

        <div className="w-full max-w-md animate-fade-in mt-16 lg:mt-10 py-8">
          
          <div className="text-center mb-8">
            {/* LOGO FORMAT LANDSCAPE (1080x720) */}
            <img 
              src="/logolazismuputih.png" 
              alt="Logo Lazismu" 
              className="w-56 md:w-64 h-auto mx-auto mb-4 object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            {/* Fallback kalau gambar error */}
            <div className="hidden w-56 md:w-64 aspect-[3/2] bg-green-600 mx-auto mb-4 items-center justify-center text-white font-extrabold text-5xl transform rotate-3 rounded-2xl shadow-lg">
              LZ
            </div>

            <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Daftar Akun Baru</h2>
            <p className="text-gray-500 mt-2 text-sm font-medium">Lengkapi form di bawah ini untuk bergabung.</p>
          </div>
          
          <form onSubmit={handleRegister} className="flex flex-col gap-5">
            {/* Nama Lengkap */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Nama Lengkap</label>
              <input 
                type="text" required placeholder="Contoh: AHMAD DAHLAN" value={form.fullName}
                className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium uppercase"
                onChange={(e) => setForm({...form, fullName: e.target.value.toUpperCase()})}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Alamat Email</label>
              <input 
                type="email" required placeholder="Contoh: ahmad@gmail.com"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium" 
                onChange={(e) => setForm({...form, email: e.target.value})} 
              />
            </div>

            {/* Nomor HP */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">No. HP / WhatsApp</label>
              <input 
                type="number" required placeholder="08xxxxxxxxxx"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium [&::-webkit-inner-spin-button]:appearance-none" 
                onChange={(e) => setForm({...form, phone: e.target.value})} 
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} required placeholder="Minimal 6 karakter"
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium pr-12" 
                  onChange={(e) => setForm({...form, password: e.target.value})} 
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-gray-400 hover:text-green-600 transition">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Konfirmasi Password */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Konfirmasi Password</label>
              <div className="relative">
                <input 
                  type={showConfirm ? "text" : "password"} required placeholder="Ulangi password di atas"
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium pr-12" 
                  onChange={(e) => setForm({...form, confirm: e.target.value})} 
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-3.5 text-gray-400 hover:text-green-600 transition">
                  {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" disabled={isLoading}
              className={`w-full text-white font-extrabold text-lg py-4 rounded-2xl transition-all mt-2 shadow-xl active:scale-95 flex justify-center items-center gap-2 ${isLoading ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-green-600 to-green-700 hover:shadow-green-200 hover:-translate-y-1'}`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Memproses...
                </>
              ) : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-base text-gray-500 mt-8 font-medium">
            Sudah punya akun? <Link href="/login" className="text-orange-600 font-bold hover:underline hover:text-orange-700 transition">Masuk di sini</Link>
          </p>
        </div>
      </div>

      {/* Tambahan CSS buat scrollbar biar rapi kalau layarnya kekecilan */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #e5e7eb;
          border-radius: 10px;
        }
      `}} />
    </div>
  );
}