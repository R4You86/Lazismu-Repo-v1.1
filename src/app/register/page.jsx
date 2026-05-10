//src/app/register/page.jsx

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
    if (form.password !== form.confirm) {
      return Swal.fire('Oops!', 'Password dan Konfirmasi Password tidak cocok!', 'error');
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        Swal.fire('Gagal!', data.message || 'Terjadi kesalahan saat mendaftar.', 'error');
      } else {
        Swal.fire({
          icon: 'success', title: 'Registrasi Berhasil!', text: 'Silahkan login menggunakan akun yang baru dibuat.', confirmButtonColor: '#16a34a'
        }).then(() => router.push(`/verify?email=${form.email}`));
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 via-green-700 to-orange-500 flex items-center justify-center p-4">
      
      {/* KOTAK DIPERBESAR: max-w-xl dan p-10 */}
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-xl relative">
        
        <Link href="/" className="absolute top-6 left-6 text-gray-400 hover:text-green-600 transition flex items-center gap-1 text-sm font-medium">
          <ArrowLeft size={18} /> Kembali
        </Link>

        <div className="text-center mt-6 mb-8">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-orange-500">
            Daftar Akun
          </h2>
          <p className="text-gray-500 mt-2 text-sm">Bergabung dengan Repository Lazismu</p>
        </div>
        
        <form onSubmit={handleRegister} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Lengkap</label>
            <input 
              type="text" required placeholder="Contoh: AHMAD DAHLAN" value={form.fullName}
              className="w-full px-4 py-3 border rounded-xl uppercase outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
              onChange={(e) => setForm({...form, fullName: e.target.value.toUpperCase()})}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input 
              type="email" required placeholder="Contoh: ahmad@gmail.com"
              className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50" 
              onChange={(e) => setForm({...form, email: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">No. Telp / WhatsApp</label>
            <input 
              type="number" required placeholder="08xxxxxxxx"
              className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50 [&::-webkit-inner-spin-button]:appearance-none" 
              onChange={(e) => setForm({...form, phone: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} required placeholder="Minimal 6 karakter"
                className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50 pr-12" 
                onChange={(e) => setForm({...form, password: e.target.value})} 
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-gray-400 hover:text-green-600">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Konfirmasi Password</label>
            <div className="relative">
              <input 
                type={showConfirm ? "text" : "password"} required placeholder="Ulangi password di atas"
                className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50 pr-12" 
                onChange={(e) => setForm({...form, confirm: e.target.value})} 
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-3.5 text-gray-400 hover:text-green-600">
                {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" disabled={isLoading}
            className={`w-full text-white font-bold py-3 rounded-xl transition mt-2 shadow-lg ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 hover:-translate-y-0.5'}`}
          >
            {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6 font-medium">
          Sudah punya akun? <Link href="/login" className="text-orange-500 font-bold hover:underline">Kembali ke halaman login</Link>
        </p>
      </div>
    </div>
  );
}