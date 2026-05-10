//src/app/login/page.jsx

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
        Swal.fire('Login Gagal!', data.message || 'Email atau Password salah.', 'error');
      } else {
        Swal.fire({
          icon: 'success', title: 'Login Berhasil!', text: 'Selamat datang...', timer: 1500, showConfirmButton: false
        }).then(() => {
          const role = data.role?.toUpperCase();
          if (role === 'ADMIN' || role === 'REVIEWER') {
            router.push('/admin');
          } else {
            router.push('/');
          }
        });
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 via-green-700 to-orange-500 flex items-center justify-center p-4">
      
      {/* KOTAK DIPERBESAR: max-w-lg dan p-10 */}
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-lg relative">
        
        <Link href="/" className="absolute top-6 left-6 text-gray-400 hover:text-green-600 transition flex items-center gap-1 text-sm font-medium">
          <ArrowLeft size={18} /> Kembali
        </Link>

        <div className="text-center mt-6 mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl shadow-md">LZ</div>
          <h2 className="text-3xl font-extrabold text-gray-800">Selamat Datang</h2>
          <p className="text-gray-500 mt-2 text-sm">Masuk ke sistem Repository</p>
        </div>
        
        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input 
              type="email" required placeholder="Masukan Email Anda"
              className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-gray-50"
              onChange={(e) => setForm({...form, email: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} required placeholder="Masukkan Password Anda"
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-gray-50 pr-12"
                onChange={(e) => setForm({...form, password: e.target.value})}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-gray-400 hover:text-green-600">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" disabled={isLoading}
            className={`w-full text-white font-bold py-3 rounded-xl transition mt-2 shadow-lg ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-orange-500 to-orange-400 hover:from-orange-600 hover:to-orange-500 hover:-translate-y-0.5'}`}
          >
            {isLoading ? 'Sedang Masuk...' : 'Masuk Sekarang'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6 font-medium">
          Belum punya akun? <Link href="/register" className="text-green-600 font-bold hover:underline">Daftar disini</Link>
        </p>
      </div>
    </div>
  );
}