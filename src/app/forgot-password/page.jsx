// src/app/forgot-password/page.jsx
'use client';
import Link from 'next/link';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowLeft, KeyRound, Mail } from 'lucide-react'; 

export default function ForgotPassword() {
  const router = useRouter();
  
  // step 1: Minta Email | step 2: Masukin OTP & Password Baru
  const [step, setStep] = useState(1); 
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Fungsi buat minta OTP ke Email
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (!res.ok) {
        Swal.fire('Gagal!', data.message, 'error');
      } else {
        Swal.fire('Terkirim!', data.message, 'success');
        setStep(2); // Lanjut ke langkah 2
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Fungsi buat Ganti Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      return Swal.fire('Oops!', 'Password baru dan konfirmasi tidak cocok!', 'error');
    }
    
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const data = await res.json();
      
      if (!res.ok) {
        Swal.fire('Gagal!', data.message, 'error');
      } else {
        Swal.fire({
          icon: 'success', 
          title: 'Berhasil!', 
          text: data.message, 
          confirmButtonColor: '#15803d'
        }).then(() => router.push('/login'));
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-5 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50 hover:bg-white transition text-gray-800 font-medium";

  return (
    <div className="min-h-screen flex font-sans bg-white">
      
      {/* BACKGROUND KIRI */}
      <div 
        className="hidden lg:flex lg:w-[55%] relative bg-cover bg-center"
        style={{ backgroundImage: "url('/backgroundlazismu.webp')" }} 
      >
        <div className="absolute inset-0 bg-gradient-to-t from-green-900/90 via-green-900/40 to-transparent"></div>
        <div className="relative z-10 flex flex-col justify-end p-16 text-white w-full h-full">
          <h1 className="text-4xl font-extrabold mb-4 leading-tight tracking-tight">
            Pemulihan Akun<br/>Repositori Lazismu
          </h1>
          <p className="text-lg text-green-50 max-w-md font-medium leading-relaxed">
            Jangan panik jika lupa kata sandi. Kami akan membantu Anda mendapatkan kembali akses ke pangkalan data.
          </p>
        </div>
      </div>

      {/* FORM KANAN */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center relative p-8 md:p-12 overflow-y-auto">
        
        <button onClick={() => step === 2 ? setStep(1) : router.push('/login')} className="absolute top-8 left-8 text-gray-500 hover:text-green-700 transition flex items-center gap-2 text-sm font-bold bg-gray-50 hover:bg-gray-100 px-5 py-2.5 rounded-full border border-gray-200">
          <ArrowLeft size={16} /> Kembali
        </button>

        <div className="w-full max-w-md animate-fade-in mt-10 lg:mt-0">
          
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              {step === 1 ? <Mail size={40} /> : <KeyRound size={40} />}
            </div>
            <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Lupa Password?</h2>
            <p className="text-gray-500 mt-2 text-base font-medium">
              {step === 1 ? 'Masukkan email yang terdaftar untuk menerima OTP.' : 'Masukkan kode OTP dan buat kata sandi baru.'}
            </p>
          </div>
          
          {step === 1 ? (
            <form onSubmit={handleRequestOTP} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Alamat Email Terdaftar</label>
                <input 
                  type="email" required placeholder="Masukan Email Anda"
                  className={inputClass}
                  value={email} onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button 
                type="submit" disabled={isLoading}
                className={`w-full text-white font-extrabold text-lg py-4 rounded-2xl transition-all mt-4 shadow-xl active:scale-95 flex justify-center items-center gap-2 ${isLoading ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-orange-200 hover:-translate-y-1'}`}
              >
                {isLoading ? 'Memproses...' : 'Kirim Kode OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Kode OTP (6 Digit)</label>
                <input 
                  type="number" required placeholder="123456"
                  className={`${inputClass} text-center tracking-[1em] text-xl font-extrabold [&::-webkit-inner-spin-button]:appearance-none`}
                  value={otp} onChange={(e) => setOtp(e.target.value)}
                />
                <p className="text-xs text-green-600 font-bold mt-2 text-center">Cek kotak masuk atau spam email Anda.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Password Baru</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} required placeholder="Minimal 6 karakter"
                    className={`${inputClass} pr-12`}
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-4 text-gray-400 hover:text-green-600 transition">
                    {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Konfirmasi Password Baru</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} required placeholder="Ulangi password baru"
                    className={`${inputClass} pr-12`}
                    value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" disabled={isLoading}
                className={`w-full text-white font-extrabold text-lg py-4 rounded-2xl transition-all mt-4 shadow-xl active:scale-95 flex justify-center items-center gap-2 ${isLoading ? 'bg-gray-400 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-green-600 to-green-700 hover:shadow-green-200 hover:-translate-y-1'}`}
              >
                {isLoading ? 'Memproses...' : 'Simpan Password Baru'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}