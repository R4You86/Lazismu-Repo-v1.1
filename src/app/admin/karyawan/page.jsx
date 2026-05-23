// src/app/admin/karyawan/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { Search, Trash2, UserPlus, ShieldAlert, Mail, User, Phone, Lock, ShieldCheck, Eye, EyeOff, Edit2, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function KelolaKaryawan() {
  const [karyawan, setKaryawan] = useState([]);
  const [form, setForm] = useState({ id: null, fullName: '', email: '', phone: '', password: '', role: 'ADMIN' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState('');

  // Tarik data dari database
  const fetchKaryawan = async () => {
    const res = await fetch('/api/admin/karyawan');
    const data = await res.json();
    setKaryawan(data);
  };

  useEffect(() => {
    fetchKaryawan();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();

    // --- SATPAM FRONTEND: Cek panjang nomor HP ---
    if (form.phone.length < 9) {
      Swal.fire('Nomor Tidak Valid', 'Coba Lagi!', 'warning');
      return; // Berhenti di sini, jangan lanjut tembak ke API
    }

    setIsLoading(true);
    
    const method = form.id ? 'PUT' : 'POST';
    
    try {
      const res = await fetch('/api/admin/karyawan', {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        Swal.fire('Berhasil!', form.id ? 'Data berhasil diperbarui.' : `${form.fullName} didaftarkan sebagai ${form.role}.`, 'success');
        setForm({ id: null, fullName: '', email: '', phone: '', password: '', role: 'ADMIN' });
        fetchKaryawan(); // Refresh tabel otomatis
      } else {
        Swal.fire('Gagal!', data.message, 'error');
      }
    } catch (error) {
      Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      id: item.id,
      fullName: item.fullName,
      email: item.email,
      phone: item.phone,
      password: '', // Password dikosongkan saat edit, hanya diisi jika ingin diubah
      role: item.role
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setForm({ id: null, fullName: '', email: '', phone: '', password: '', role: 'ADMIN' });
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Cabut Akses?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Cabut!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        // PERHATIKAN BARIS INI (Pakai ?id=)
        await fetch(`/api/admin/karyawan?id=${id}`, { method: 'DELETE' });
        
        Swal.fire('Terhapus!', 'Hak akses berhasil dicabut.', 'success');
        fetchKaryawan(); // Refresh tabel
      }
    });
  };

  const filteredKaryawan = karyawan.filter(item => 
    item.fullName.toLowerCase().includes(search.toLowerCase()) ||
    item.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Kelola Akses Internal</h2>
        <p className="text-gray-500 mt-1 font-medium">Tambah dan manajemen akun Administrator atau Validator Lazismu.</p>
      </div>

      {/* FORM INPUT KEREN (DI ATAS TABEL) */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-green-800 to-green-700 px-6 py-4 flex items-center gap-2">
          {form.id ? <Edit2 className="text-orange-400" size={20} /> : <UserPlus className="text-orange-400" size={20} />}
          <h3 className="text-white font-bold">{form.id ? 'Edit Akses Karyawan' : 'Form Tambah Akses Baru'}</h3>
        </div>
        
        <form onSubmit={handleSave} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Nama Lengkap */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <User size={16} className="text-green-600"/> Nama Lengkap
              </label>
              <input 
                type="text" required placeholder="Contoh: AHMAD DAHLAN"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition uppercase text-sm"
                value={form.fullName}
                onChange={(e) => setForm({...form, fullName: e.target.value.toUpperCase()})}
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Mail size={16} className="text-green-600"/> Email Instansi
              </label>
              <input 
                type="email" required placeholder="admin@lazismu.org"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
              />
            </div>

            {/* No Phone */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Phone size={16} className="text-green-600"/> No. HP / WhatsApp
              </label>
              <input 
                type="number" required placeholder="0812XXXXXXXX"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm [&::-webkit-inner-spin-button]:appearance-none"
                value={form.phone}
                onChange={(e) => setForm({...form, phone: e.target.value})}
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Lock size={16} className="text-green-600"/> Password Sementara
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} required={!form.id} 
                  placeholder={form.id ? "•••••••• (Kosongkan jika tidak diubah)" : "••••••••"}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm pr-12"
                  value={form.password}
                  onChange={(e) => setForm({...form, password: e.target.value})}
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-4 top-3 text-gray-400 hover:text-green-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Role Select */}
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <ShieldCheck size={16} className="text-green-600"/> Level Akses (Role)
              </label>
              <select 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm font-bold text-gray-700 cursor-pointer"
                value={form.role}
                onChange={(e) => setForm({...form, role: e.target.value})}
              >
                <option value="ADMIN">ADMINISTRATOR</option>
                <option value="VALIDATOR">VALIDATOR</option>
              </select>
            </div>

            {/* Submit Button */}
            <div className="flex items-end gap-2">
              <button 
                type="submit" disabled={isLoading}
                className={`flex-1 py-3.5 rounded-xl text-white font-bold shadow-lg transition transform hover:-translate-y-1 active:scale-95 ${isLoading ? 'bg-gray-400' : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700'}`}
              >
                {isLoading ? 'Sedang Memproses...' : (form.id ? 'Perbarui Akses' : 'Simpan & Berikan Akses')}
              </button>
              {form.id && (
                <button 
                  type="button" onClick={handleCancel}
                  className="p-3.5 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 transition shadow-md"
                  title="Batal Edit"
                >
                  <XCircle size={24} />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-xl flex items-center gap-4 text-sm text-yellow-800 shadow-sm">
        <ShieldAlert size={24} className="text-yellow-600 shrink-0" />
        <p className="font-medium">
          <b>Penting:</b> Pastikan email dan nomor WhatsApp benar. Akun <b>ADMIN</b> memiliki kendali penuh, sedangkan <b>Validator</b> fokus pada validasi dokumen.
        </p>
      </div>

      {/* TABEL DATA */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-700">Daftar Pemegang Akses</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input 
              type="text" placeholder="Cari nama karyawan..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-full text-sm outline-none focus:ring-2 focus:ring-green-500"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white border-b uppercase text-[11px] tracking-widest text-gray-400 font-bold">
              <tr>
                <th className="p-6">Pemegang Akses</th>
                <th className="p-6">Informasi Kontak</th>
                <th className="p-6 text-center">Level</th>
                <th className="p-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredKaryawan.map((item) => (
                <tr key={item.id} className="hover:bg-green-50/30 transition group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg transform group-hover:rotate-6 transition ${item.role === 'ADMIN' ? 'bg-orange-500' : 'bg-blue-500'}`}>
                        {item.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">{item.fullName}</p>
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-tighter">ID: {item.id.substring(0,8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-gray-600 font-medium italic">
                        <Mail size={14} className="text-gray-400"/> {item.email}
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 font-medium">
                        <Phone size={14} className="text-gray-400"/> {item.phone}
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-center">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm border ${item.role === 'ADMIN' ? 'bg-green-800 text-white border-green-900' : 'bg-blue-600 text-white border-blue-700'}`}>
                      {item.role}
                    </span>
                  </td>
                  <td className="p-6 text-center">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => handleEdit(item)}
                        className="bg-blue-50 text-blue-600 p-3 rounded-xl hover:bg-blue-600 hover:text-white transition shadow-sm"
                        title="Edit Akses"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="bg-red-50 text-red-600 p-3 rounded-xl hover:bg-red-600 hover:text-white transition shadow-sm hover:shadow-red-200" 
                        title="Cabut Akses"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}