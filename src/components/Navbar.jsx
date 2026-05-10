// src/components/Navbar.jsx
'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ChevronDown, ChevronRight, User, Upload, Settings, LogOut, BookOpen } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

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

  const isActive = (path) => pathname === path;
  const isKategoriActive = pathname.startsWith('/kategori');

  return (
    <nav className={`bg-white shadow-md px-8 flex justify-between items-center fixed w-full top-0 z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      
      {/* Kiri: Logo & Nama Baru */}
      <div className="flex items-center gap-3 py-4">
        <div className="w-10 h-10 bg-orange-400 rounded-full flex items-center justify-center text-white font-bold">
          <BookOpen size={18} />
        </div> 
        <Link href="/" className="font-extrabold text-xl tracking-tight flex gap-1.5">
          <span className="text-green-700">Repositori</span>
          <span className="text-orange-400">Lazismu Banyumas</span>
        </Link>
      </div>
      
      {/* Kanan: Menu & Tombol Auth */}
      <div className="flex gap-6 items-center font-medium">
        
        <Link href="/" className={`relative group py-5 transition ${isActive('/') ? 'text-green-700 font-bold' : 'text-gray-600 hover:text-green-700 font-semibold'}`}>
          Home
          <span className={`absolute bottom-[18px] left-0 w-full h-0.5 bg-green-600 transform origin-left transition-transform duration-300 ease-out ${isActive('/') ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
        </Link>
        
        <Link href="/latest" className={`relative group py-5 transition ${isActive('/latest') ? 'text-green-700 font-bold' : 'text-gray-600 hover:text-green-700 font-semibold'}`}>
          Latest
          <span className={`absolute bottom-[18px] left-0 w-full h-0.5 bg-green-600 transform origin-left transition-transform duration-300 ease-out ${isActive('/latest') ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
        </Link>
        
        <div className={`relative group cursor-pointer py-5 transition ${isKategoriActive ? 'text-green-700 font-bold' : 'text-gray-600 hover:text-green-700 font-semibold'}`}>
          <div className="flex items-center gap-1 transition">
            Kategori <ChevronDown size={16} className="group-hover:rotate-180 transition-transform duration-200"/>
          </div>
          <span className={`absolute bottom-[18px] left-0 w-full h-0.5 bg-green-600 transform origin-left transition-transform duration-300 ease-out ${isKategoriActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>

          <div className="absolute top-full left-0 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 font-normal">
            <Link href="/kategori/tahun" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition rounded-t-xl">Tahun</Link>
            <Link href="/kategori/bidang" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Bidang</Link>
            
            {/* Dropdown Akreditasi */}
            <div className="relative group/akreditasi">
              <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition cursor-pointer">
                Akreditasi <ChevronRight size={16} />
              </div>
              <div className="absolute top-0 left-full w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover/akreditasi:opacity-100 group-hover/akreditasi:visible transition-all duration-200 overflow-hidden ml-1">
                <Link href="/kategori/akreditasi/non-sinta" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Non-Sinta</Link>
                <Link href="/kategori/akreditasi/sinta-1" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Sinta 1</Link>
                <Link href="/kategori/akreditasi/sinta-2" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Sinta 2</Link>
                <Link href="/kategori/akreditasi/sinta-3" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Sinta 3</Link>
                <Link href="/kategori/akreditasi/sinta-4" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Sinta 4</Link>
                <Link href="/kategori/akreditasi/sinta-5" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Sinta 5</Link>
              </div>
            </div>
            
            {/* Dropdown Jenis */}
            <div className="relative group/jenis">
              <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition cursor-pointer rounded-b-xl">
                Jenis <ChevronRight size={16} />
              </div>
              <div className="absolute top-0 left-full w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover/jenis:opacity-100 group-hover/jenis:visible transition-all duration-200 overflow-hidden ml-1">
                <Link href="/kategori/jenis/skripsi" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Skripsi</Link>
                <Link href="/kategori/jenis/artikel" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition">Artikel Ilmiah</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="relative hidden lg:block ml-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Cari judul/topik..." 
            className="pl-9 pr-4 py-2 w-56 xl:w-64 border border-gray-200 bg-gray-50 rounded-full text-sm font-normal focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-all"
          />
        </div>
        
        <div className="flex gap-3 border-l-2 border-gray-200 pl-6 ml-2 items-center">
          {isLoggedIn ? (
            <>
              <Link href="/unggah" className="flex items-center gap-1.5 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-bold text-sm shadow-sm">
                <Upload size={16} /> Unggah
              </Link>
              
              <div className="relative group cursor-pointer py-2">
                <div className="flex items-center gap-1.5 px-4 py-2 border-2 border-green-600 text-green-700 rounded-lg hover:bg-green-50 transition font-bold text-sm bg-white">
                  <User size={16} /> {userName || 'Profil'} <ChevronDown size={14} className="group-hover:rotate-180 transition-transform"/>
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
              <Link href="/login" className="px-5 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition font-bold text-sm">
                Login
              </Link>
              <Link href="/register" className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold text-sm">
                Register
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}