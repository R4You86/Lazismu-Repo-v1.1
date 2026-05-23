// src/app/login/page.jsx — Login untuk USER biasa
'use client';
import Link from 'next/link';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();

      if (!res.ok) {
        Swal.fire('Login Gagal!', data.message || 'Email atau password salah.', 'error');
      } else {
        Swal.fire({
          icon: 'success', title: 'Login Berhasil!',
          text: `Selamat datang, ${data.user?.fullName}!`,
          timer: 1500, showConfirmButton: false
        }).then(() => {
          router.push('/');
          router.refresh();
        });
      }
    } catch {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-white">
      <div
        className="hidden lg:flex lg:w-[55%] relative bg-cover bg-center"
        style={{ backgroundImage: "url('/backgroundlazismu.webp')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-green-900/90 via-green-900/40 to-transparent"></div>
        <div className="relative z-10 flex flex-col justify-end p-16 text-white w-full h-full">
          <h1 className="text-4xl font-extrabold mb-4 leading-tight tracking-tight">
            Selamat Datang di<br />Repositori Lazismu Banyumas
          </h1>
          <p className="text-lg text-green-50 max-w-md font-medium leading-relaxed">
            Pusat pangkalan data dan arsip digital untuk kemudahan akses informasi, penelitian, dan transparansi lembaga.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center relative p-8 md:p-12">
        <Link href="/" className="absolute top-8 left-8 text-gray-500 hover:text-green-700 transition flex items-center gap-2 text-sm font-bold bg-gray-50 hover:bg-gray-100 px-5 py-2.5 rounded-full border border-gray-200">
          <ArrowLeft size={16} /> Kembali
        </Link>

        <div className="w-full max-w-md mt-10 lg:mt-0">
          <div className="text-center mb-8">
            <img src="/logolazismuputih.png" alt="Logo Lazismu"
              className="w-64 md:w-72 h-auto mx-auto mb-6 object-contain"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Masuk ke Akun Anda</h2>
            <p className="text-gray-500 mt-2 text-base font-medium">Silakan isi kredensial untuk melanjutkan.</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Alamat Email</label>
              <input type="email" required placeholder="Masukan Email Anda"
                className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••"
                  className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium pr-12"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-4 text-gray-400 hover:text-green-600 transition">
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
              <div className="text-right mt-2.5">
                <Link href="/forgot-password" className="text-sm font-bold text-green-600 hover:text-green-700 transition">Lupa Password?</Link>
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className={`w-full text-white font-extrabold text-lg py-4 rounded-2xl transition-all mt-4 shadow-xl active:scale-95 flex justify-center items-center gap-2 ${isLoading ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-orange-200 hover:-translate-y-1'}`}
            >
              {isLoading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Memproses...</> : 'Masuk Sekarang'}
            </button>
          </form>

          <p className="text-center text-base text-gray-500 mt-10 font-medium">
            Belum punya akun?{' '}
            <Link href="/register" className="text-green-600 font-bold hover:underline hover:text-green-700 transition">Daftar sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
}