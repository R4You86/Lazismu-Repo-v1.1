// src/components/Navbar.jsx
'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ChevronDown, User, Upload, Settings, LogOut } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setIsLoggedIn(true);
          setUserName(data.fullName.split(' ')[0]);
        }
      } catch (error) {
        setIsLoggedIn(false);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleLogout = () => {
    Swal.fire({
      title: 'Mau Keluar?',
      text: "Anda akan keluar dari akun.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Logout!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch('/api/auth/logout', { method: 'POST' });
        setIsLoggedIn(false);
        Swal.fire('Berhasil', 'Anda telah logout.', 'success');
        router.push('/');
        router.refresh();
      }
    });
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      router.push(`/latest?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery(''); // Bersihkan input setelah search
    }
  };

  const isActive = (path) => pathname === path;
  const isKategoriActive = pathname.startsWith('/kategori');

  return (
    <nav className={`bg-white shadow-md px-4 sm:px-8 flex justify-between items-center fixed w-full top-0 z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      
      {/* Kiri: Logo & Nama */}
      <div className="flex items-center gap-3 py-3 md:py-4">
        <Link href="/" className="flex items-center hover:opacity-90 transition">
          <img 
            src="/LAZISMUH.png" 
            alt="Logo Lazismu" 
            className="h-8 md:h-10 w-auto object-contain" 
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div className="hidden h-10 md:h-12 w-16 md:w-20 bg-orange-400 rounded-lg items-center justify-center text-white font-bold text-sm tracking-widest shadow-sm">
            LZ
          </div>
          
          <div className="font-extrabold text-lg md:text-xl tracking-tight hidden sm:flex items-center gap-1.5 ml-3">
            <span className="text-green-700">Repositori</span>
            <span className="text-orange-500">Lazismu Banyumas</span>
          </div>
        </Link>
      </div>
      
      {/* Kanan: Menu & Tombol Auth */}
      <div className="flex gap-6 items-center font-medium">
        
        <Link href="/" className={`relative hidden xl:block py-5 transition ${isActive('/') ? 'text-green-700 font-bold' : 'text-gray-600 hover:text-green-700 font-semibold'}`}>
          Home
          <span className={`absolute bottom-[18px] left-0 w-full h-0.5 bg-green-600 transform origin-left transition-transform duration-300 ease-out ${isActive('/') ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
        </Link>
        
        <Link href="/latest" className={`relative hidden xl:block py-5 transition ${isActive('/latest') ? 'text-green-700 font-bold' : 'text-gray-600 hover:text-green-700 font-semibold'}`}>
          Latest
          <span className={`absolute bottom-[18px] left-0 w-full h-0.5 bg-green-600 transform origin-left transition-transform duration-300 ease-out ${isActive('/latest') ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
        </Link>
        
        {/* DROPDOWN KATEGORI BARU */}
        <div className={`relative hidden lg:block group cursor-pointer py-5 transition ${isKategoriActive ? 'text-green-700 font-bold' : 'text-gray-600 hover:text-green-700 font-semibold'}`}>
          <div className="flex items-center gap-1 transition">
            Kategori <ChevronDown size={16} className="group-hover:rotate-180 transition-transform duration-200"/>
          </div>
          <span className={`absolute bottom-[18px] left-0 w-full h-0.5 bg-green-600 transform origin-left transition-transform duration-300 ease-out ${isKategoriActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>

          <div className="absolute top-full left-0 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 font-normal">
            <Link href="/kategori/tahun" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition rounded-t-xl border-b border-gray-50">Tahun Publikasi</Link>
            <Link href="/kategori/jenis" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition border-b border-gray-50">Jenis Dokumen</Link>
            <Link href="/kategori/akreditasi" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition rounded-b-xl">Akreditasi SINTA</Link>
          </div>
        </div>

        {/* KOLOM PENCARIAN (Sudah Berfungsi) */}
        <div className="relative hidden lg:block ml-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Cari judul lalu Enter..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            className="pl-9 pr-4 py-2 w-48 xl:w-64 border border-gray-200 bg-gray-50 rounded-full text-sm font-normal focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-all"
          />
        </div>
        
        <div className="flex gap-3 border-l-2 border-gray-200 pl-4 lg:pl-6 ml-2 items-center">
          {isLoggedIn ? (
            <>
              <Link href="/unggah" className="flex items-center gap-1.5 px-4 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-bold text-sm shadow-sm">
                <Upload size={16} /> <span className="hidden sm:block">Unggah</span>
              </Link>
              
              <div className="relative group cursor-pointer py-2">
                <div className="flex items-center gap-1.5 px-4 py-2.5 border-2 border-green-600 text-green-700 rounded-lg hover:bg-green-50 transition font-bold text-sm bg-white">
                  <User size={16} /> <span className="hidden sm:block">{userName || 'Profil'}</span> <ChevronDown size={14} className="group-hover:rotate-180 transition-transform"/>
                </div>

                <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden z-50 font-normal">
                  <Link href="/profil/setting" className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">
                    <Settings size={16} /> Setting
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition w-full text-left font-medium">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="px-5 py-2.5 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition font-bold text-sm">
                Login
              </Link>
              <Link href="/register" className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold text-sm hidden sm:block">
                Register
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}