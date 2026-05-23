// src/app/validator/login/page.jsx — Login KHUSUS VALIDATOR
// Halaman ini tidak ditautkan dari mana pun di UI publik
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { Eye, EyeOff, ClipboardCheck } from 'lucide-react';

export default function ValidatorLogin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/validator/login', {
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
          router.push('/validator');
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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-900/40 border border-blue-700/40 mb-5 shadow-lg shadow-blue-900/30">
            <ClipboardCheck size={32} className="text-blue-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Portal Validator</h1>
          <p className="text-gray-500 mt-1.5 text-sm font-medium">Repositori Lazismu Banyumas</p>
        </div>

        {/* Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Validator</label>
              <input type="email" required placeholder=""
                className="w-full px-4 py-3.5 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-white font-medium placeholder-gray-600 transition"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••••••"
                  className="w-full px-4 py-3.5 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-white font-medium placeholder-gray-600 transition pr-12"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-4 text-gray-500 hover:text-blue-400 transition">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className={`w-full font-bold py-3.5 rounded-xl transition-all mt-2 flex justify-center items-center gap-2 ${isLoading ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40 active:scale-95'}`}
            >
              {isLoading
                ? <><div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div> Memverifikasi...</>
                : <><ClipboardCheck size={18} /> Masuk ke Panel Validator</>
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