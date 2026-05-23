// src/app/admin/login/page.jsx — Login KHUSUS ADMIN
// Halaman ini tidak ditautkan dari mana pun di UI publik
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();

      if (!res.ok) {
        Swal.fire('Akses Ditolak', data.message || 'Kredensial tidak valid.', 'error');
      } else {
        Swal.fire({
          icon: 'success', title: 'Selamat Datang!',
          text: data.user?.fullName,
          timer: 1200, showConfirmButton: false
        }).then(() => {
          router.push('/admin');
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
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-green-900/50 border border-green-700/50 mb-5 shadow-lg shadow-green-900/30">
            <ShieldCheck size={32} className="text-green-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Portal Admin</h1>
          <p className="text-gray-500 mt-1.5 text-sm font-medium">Repositori Lazismu Banyumas</p>
        </div>

        {/* Form */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Admin</label>
              <input type="email" required placeholder=""
                className="w-full px-4 py-3.5 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-white font-medium placeholder-gray-600 transition"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••••••"
                  className="w-full px-4 py-3.5 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-white font-medium placeholder-gray-600 transition pr-12"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-4 text-gray-500 hover:text-green-400 transition">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className={`w-full font-bold py-3.5 rounded-xl transition-all mt-2 flex justify-center items-center gap-2 ${isLoading ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/40 active:scale-95'}`}
            >
              {isLoading
                ? <><div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div> Memverifikasi...</>
                : <><ShieldCheck size={18} /> Masuk ke Panel Admin</>
              }
            </button>
          </form>
        </div>

        <p className="text-center text-gray-700 text-xs mt-8 font-medium">
          Akses terbatas. Hanya untuk personel yang berwenang.
        </p>
      </div>
    </div>
  );
}