// src/app/admin/users/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { Search, Trash2, UserCheck, ShieldQuestion } from 'lucide-react';
import Swal from 'sweetalert2';

export default function KelolaUser() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  // 1. Fungsi buat narik data beneran dari database
  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error("Gagal tarik data:", error);
    }
  };

  // 2. Panggil fungsi tariknya pas halaman pertama dibuka
  useEffect(() => {
    fetchUsers();
  }, []);

  // 3. Fungsi hapus pakai jalur ?id=
  const handleDelete = (id) => {
    Swal.fire({
      title: 'Hapus User?',
      text: "Akun ini tidak akan bisa login lagi!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Hapus!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          // Nembak API Delete dengan Query Parameter
          await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
          
          Swal.fire('Terhapus!', 'Data user berhasil dihapus.', 'success');
          fetchUsers(); // Refresh tabel biar yang dihapus langsung ilang dari layar
        } catch (error) {
          Swal.fire('Error', 'Gagal menghapus data', 'error');
        }
      }
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2 text-gray-800">Kelola Pengguna Umum</h2>
      <p className="text-gray-500 mb-6">Manajemen akun pendaftar umum (Mahasiswa/Masyarakat).</p>

      {/* Bar Pencarian */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Cari nama atau email user..." 
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tabel Data User (Tanpa Kolom Role) */}
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Nama Lengkap</th>
              <th className="p-4 font-semibold text-gray-600">Email</th>
              <th className="p-4 font-semibold text-gray-600">No. Telp</th>
              <th className="p-4 font-semibold text-gray-600 text-center">Status</th>
              <th className="p-4 font-semibold text-gray-600">Tgl Daftar</th>
              <th className="p-4 font-semibold text-gray-600 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50 transition">
                <td className="p-4 font-bold text-gray-800">{user.fullName}</td>
                <td className="p-4 text-gray-600">{user.email}</td>
                <td className="p-4 text-gray-600">{user.phone}</td>
                <td className="p-4 text-center">
                  {user.isVerified ? (
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center justify-center gap-1 w-fit mx-auto">
                      <UserCheck size={14}/> Aktif
                    </span>
                  ) : (
                    <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold flex items-center justify-center gap-1 w-fit mx-auto">
                      <ShieldQuestion size={14}/> Pending
                    </span>
                  )}
                </td>
                <td className="p-4 text-gray-500">{user.createdAt}</td>
                <td className="p-4 flex gap-2 justify-center">
                  <button onClick={() => handleDelete(user.id)} className="bg-red-50 text-red-600 p-2 rounded hover:bg-red-600 hover:text-white transition" title="Hapus Akun">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}