// src/app/admin/layout.jsx
'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Database, Users, Archive, Settings, 
  LogOut, ChevronDown, ChevronUp, UserCog, UserCircle 
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';

export default function AdminLayout({ children }) {
  const router = useRouter();
  
  // State buat nyimpen nama dan ngatur buka-tutup menu dropdown
  const [userName, setUserName] = useState('Memuat...');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Ambil data user yang lagi login pas halaman pertama kali dibuka
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          // Set namanya jadi huruf kapital depannya (Title Case)
          setUserName(data.fullName);
        } else {
          setUserName('Administrator');
        }
      } catch (error) {
        setUserName('Administrator');
      }
    }
    fetchUser();
  }, []);

  const handleLogout = async () => {
    Swal.fire({
      title: 'Yakin mau keluar?',
      text: "Sesi Anda akan diakhiri dan token akan dihapus.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ya, Logout!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch('/api/auth/logout', { method: 'POST' });
          if (res.ok) {
            router.push('/');
            router.refresh(); 
          }
        } catch (error) {
          Swal.fire('Error', 'Gagal menghubungi server', 'error');
        }
      }
    });
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar / Navbar Kiri */}
      <aside className="w-64 bg-green-800 text-white flex flex-col shadow-xl z-10">
        <div className="p-6 text-center border-b border-green-700">
          <div className="w-16 h-16 bg-orange-500 flex items-center justify-center font-bold text-2xl rounded-full mx-auto mb-3 shadow-md">
            {userName.substring(0, 1).toUpperCase()} {/* Inisial Nama */}
          </div>
          <h1 className="font-bold text-lg">Repository Lazismu</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <Link href="/admin" className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-700 transition font-medium">
            <LayoutDashboard size={20}/> Dashboard
          </Link>
          <Link href="/admin/bank-data" className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-700 transition font-medium">
            <Database size={20}/> Bank Data
          </Link>

          {/* DROPDOWN KELOLA AKSES */}
          <div>
            <button 
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-green-700 transition font-medium"
            >
              <div className="flex items-center gap-3">
                <Users size={20}/> Kelola Akses
              </div>
              {isUserMenuOpen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
            </button>
            
            {/* Sub-menu (Muncul kalau isUserMenuOpen bernilai true) */}
            {isUserMenuOpen && (
              <div className="ml-8 mt-1 space-y-1">
                <Link href="/admin/karyawan" className="flex items-center gap-3 p-2 rounded-lg text-sm hover:bg-green-700 text-green-100 hover:text-white transition">
                  <UserCog size={18}/> Kelola Karyawan
                </Link>
                <Link href="/admin/users" className="flex items-center gap-3 p-2 rounded-lg text-sm hover:bg-green-700 text-green-100 hover:text-white transition">
                  <UserCircle size={18}/> Kelola User
                </Link>
              </div>
            )}
          </div>

          <Link href="/admin/backup" className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-700 transition font-medium">
            <Archive size={20}/> Backup Data
          </Link>
          <Link href="/admin/setting" className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-700 transition font-medium">
            <Settings size={20}/> Pengaturan
          </Link>
        </nav>

        <div className="p-4 border-t border-green-700 bg-green-900/30">
          <p className="text-sm mb-4 text-center text-green-100">
            Hallo, Administrator <br/>
            <b className="text-white text-base truncate block mt-1">{userName}</b>
          </p>
          <button onClick={handleLogout} className="flex items-center justify-center gap-2 w-full p-2.5 bg-red-600 rounded-lg font-bold hover:bg-red-700 hover:shadow-lg transition">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 bg-gray-50">
        {children}
      </main>
    </div>
  );
}