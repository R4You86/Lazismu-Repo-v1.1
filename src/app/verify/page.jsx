'use client';
import { useState, useRef, useEffect, Suspense } from 'react';
import Swal from 'sweetalert2';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Ambil email dari URL, misal: /verify?email=user@example.com
  const emailDariURL = searchParams.get('email') || '';
  
  const [email, setEmail] = useState(emailDariURL);
  const [otp, setOtp] = useState(new Array(6).fill("")); // State untuk 6 kotak input
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(0); // State untuk hitung mundur cooldown
  const [canResend, setCanResend] = useState(true);
  
  const inputRefs = useRef([]); // Ref untuk mengontrol fokus tiap kotak

  // Logic Timer Hitung Mundur (Cooldown 2 Menit)
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Fungsi saat angka diinput ke kotak
  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false; // Hanya boleh angka

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Otomatis pindah fokus ke kotak sebelah kanan jika sudah terisi
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Fungsi handle hapus (Backspace) agar kursor mundur ke kiri
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Fungsi Kirim Ulang Kode OTP
  const handleResendCode = async () => {
    if (!canResend) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (res.ok) {
        Swal.fire('Terkirim!', 'Kode OTP baru telah dikirim ke email Anda.', 'success');
        setCanResend(false);
        setTimer(120); // Set cooldown 120 detik (2 menit)
      } else {
        Swal.fire('Gagal!', data.message || 'Gagal mengirim ulang kode.', 'error');
      }
    } catch (error) {
      Swal.fire('Error!', 'Terjadi masalah jaringan.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Fungsi Utama Verifikasi OTP
  const handleVerify = async (e) => {
    e.preventDefault();
    const otpFull = otp.join(""); // Gabungkan array 6 kotak jadi 1 string

    if (otpFull.length < 6) {
      return Swal.fire('Oops!', 'Masukkan 6 digit kode OTP secara lengkap.', 'warning');
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpFull })
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire('Gagal!', data.message || 'Kode OTP salah atau kedaluwarsa.', 'error');
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Verifikasi Berhasil!',
          text: 'Akun Anda aktif, silakan login.',
          confirmButtonColor: '#16a34a'
        }).then(() => {
          router.push('/login');
        });
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-xl relative mt-10">
      {/* Tombol Kembali */}
      <Link href="/login" className="absolute top-6 left-6 text-gray-400 hover:text-green-600 transition flex items-center gap-1 text-sm font-medium">
        <ArrowLeft size={18} /> Ke Login
      </Link>

      <div className="text-center mt-6 mb-8">
        <div className="w-20 h-20 bg-orange-100 rounded-full mx-auto mb-4 flex items-center justify-center text-orange-600 shadow-sm">
          <ShieldCheck size={40} />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Verifikasi OTP</h2>
        <p className="text-gray-500 mt-2 text-sm leading-relaxed">
          Kami telah mengirimkan 6 digit kode verifikasi ke: <br/>
          <span className="text-gray-800 font-bold">{email}</span>
        </p>
      </div>
      
      <form onSubmit={handleVerify} className="flex flex-col gap-8">
        {/* Container Kotak Input OTP */}
        <div className="flex justify-between gap-2">
          {otp.map((data, index) => (
            <input
              key={index}
              type="text"
              maxLength="1"
              ref={(el) => (inputRefs.current[index] = el)}
              value={data}
              onChange={(e) => handleChange(e.target, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-12 h-16 md:w-16 md:h-20 text-center text-3xl font-bold border-2 rounded-xl bg-gray-50 focus:bg-white focus:border-green-600 focus:ring-4 focus:ring-green-100 outline-none transition-all text-green-700 shadow-inner"
            />
          ))}
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          className={`w-full text-white font-bold py-4 rounded-xl transition shadow-lg text-lg ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-green-700 to-green-600 hover:shadow-green-200 hover:-translate-y-1 active:scale-95'}`}
        >
          {isLoading ? 'Sedang Memverifikasi...' : 'Konfirmasi Verifikasi'}
        </button>

        {/* Bagian Resend Code */}
        <div className="text-center text-sm text-gray-500">
          Tidak menerima kode?{' '}
          {canResend ? (
            <button 
              type="button" 
              onClick={handleResendCode}
              className="text-green-600 font-bold hover:underline transition"
            >
              Kirim Ulang
            </button>
          ) : (
            <span className="text-gray-400 bg-gray-100 px-3 py-1 rounded-full font-medium">
              Kirim ulang tersedia dalam <span className="text-orange-500 font-bold">{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}</span>
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

// Komponen Utama dengan Suspense agar tidak error saat build
export default function Verify() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-700 to-orange-500 flex items-center justify-center p-4 font-sans">
      <Suspense fallback={<div className="text-white animate-pulse font-bold text-xl">Menyiapkan Enkripsi...</div>}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}