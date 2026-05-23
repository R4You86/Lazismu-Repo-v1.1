// src/app/profil/setting/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, FileText, ArrowLeft, LogOut, Save, Trash2, CheckCircle, Clock, XCircle, AlertCircle, Eye } from 'lucide-react';
import Swal from 'sweetalert2';
import Link from 'next/link';

export default function SettingProfile() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('profil');
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    pendidikan: '',
    namaGelar: '',
    role: 'USER'
  });

  const [myDocs, setMyDocs] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setProfile({
            fullName: data.fullName || '',
            email: data.email || '',
            phone: data.phone || '',
            pendidikan: data.pendidikan || '',
            namaGelar: data.namaGelar || '',
            role: data.role || 'USER'
          });
          
          if (data.documents) {
            setMyDocs(data.documents);
          }
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Error fetch data profil');
      }
    };
    fetchUserData();
  }, [router]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (profile.phone.length < 9) {
      Swal.fire('Nomor Tidak Valid', 'Coba Lagi!', 'warning');
      return; 
    }
    setIsLoading(true);
    setTimeout(() => {
      Swal.fire({
        title: 'Tersimpan!',
        text: 'Profil berhasil diperbarui.',
        icon: 'success',
        confirmButtonColor: '#15803d'
      });
      setIsLoading(false);
    }, 1000);
  };

  const handleDeleteDoc = async (id) => {
    Swal.fire({
      title: 'Hapus Dokumen?',
      text: "Data yang dihapus dari sistem repositori ini tidak bisa dikembalikan!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Ya, Hapus Permanen!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch(`/api/dokumen/${id}`, { method: 'DELETE' });
          if (res.ok) {
            setMyDocs(myDocs.filter(doc => doc.id !== id));
            Swal.fire('Terhapus!', 'Dokumen berhasil dihapus permanen dari sistem.', 'success');
          } else {
            const err = await res.json();
            Swal.fire('Gagal!', err.message || 'Terjadi kesalahan.', 'error');
          }
        } catch (error) {
          Swal.fire('Error!', 'Gagal menghubungi server.', 'error');
        }
      }
    });
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'Mau Keluar?',
      text: "Sesi Anda akan diakhiri.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Logout'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/');
        router.refresh();
      }
    });
  };

  // PERBAIKAN: Validasi gelar aktif mulai dari D1 sampai S3
  const isKuliah = ['D1', 'D2', 'D3', 'S1', 'S2', 'S3'].includes(profile.pendidikan);
  
  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none text-sm font-medium text-gray-800";

  return (
    <div className="min-h-screen bg-gray-100 flex font-sans">
      
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-10 shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-extrabold text-green-700 tracking-tight">Pengaturan</h2>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('profil')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'profil' ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
          >
            <User size={18} /> Profil Saya
          </button>
          
          {profile.role === 'USER' && (
            <button 
              onClick={() => setActiveTab('unggahan')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'unggahan' ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
            >
              <FileText size={18} /> Dokumen Unggahan
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-2 bg-gray-50/50">
          <Link href={profile.role !== 'USER' ? `/${profile.role.toLowerCase()}` : '/'} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">
            <ArrowLeft size={18} /> Kembali
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-600 hover:bg-red-100 transition-colors"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-8 lg:p-12">
        <div className="max-w-4xl mx-auto">
          
          {activeTab === 'profil' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Profil Saya</h1>
                <span className="text-xs font-bold bg-green-100 text-green-800 px-3 py-1 rounded-full uppercase">{profile.role}</span>
              </div>

              <form onSubmit={handleSaveProfile} className="p-8">
                {/* PERBAIKAN: Fungsi upload foto dimatikan, hanya tampilan UI statis */}
                <div className="flex flex-col items-center mb-10 pb-8 border-b border-gray-100">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100 flex items-center justify-center">
                    <User size={64} className="text-gray-300" />
                  </div>
                  <p className="mt-4 font-bold text-gray-700">Foto Profil</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap / Instansi</label>
                    <input type="text" className={inputClass} value={profile.fullName} onChange={e => setProfile({...profile, fullName: e.target.value})} required/>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Alamat Email</label>
                    <input type="email" className={`${inputClass} bg-gray-100 text-gray-500 cursor-not-allowed`} value={profile.email} readOnly/>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Nomor HP/WA</label>
                    <input type="text" className={inputClass} value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} required/>
                  </div>

                  {profile.role === 'USER' && (
                    <>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Pendidikan Terakhir</label>
                        <select className={`${inputClass} cursor-pointer`} value={profile.pendidikan} onChange={e => setProfile({...profile, pendidikan: e.target.value})}>
                          <option value="">-- Pilih Tingkat --</option>
                          <option value="SMA">SMA Sederajat</option>
                          <option value="D1">Diploma 1 (D1)</option>
                          <option value="D2">Diploma 2 (D2)</option>
                          <option value="D3">Diploma 3 (D3)</option>
                          <option value="S1">Sarjana (S1)</option>
                          <option value="S2">Magister (S2)</option>
                          <option value="S3">Doktor (S3)</option>
                        </select>
                      </div>
                      {isKuliah && (
                        <div className="md:col-span-2">
                          <label className="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap beserta Gelar</label>
                          <input type="text" placeholder="Contoh: Budi, S.Kom." className={inputClass} value={profile.namaGelar} onChange={e => setProfile({...profile, namaGelar: e.target.value})} />
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-10 flex justify-end">
                  <button type="submit" disabled={isLoading} className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition shadow-md">
                    <Save size={18} /> {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'unggahan' && profile.role === 'USER' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Dokumen Unggahan Saya</h1>
              </div>
              <div className="p-8 space-y-4">
                {myDocs.length === 0 ? (
                  <div className="text-center py-10">
                    <FileText size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 font-medium">Anda belum mengunggah dokumen apapun.</p>
                  </div>
                ) : (
                  myDocs.map((doc) => (
                    <div key={doc.id} className="flex flex-col md:flex-row md:items-start justify-between p-6 border border-gray-200 rounded-2xl hover:border-green-300 hover:shadow-sm transition bg-white">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-gray-100 text-gray-600 border border-gray-200">
                            ID: {doc.codeId.substring(0, 8).toUpperCase()}
                          </span>
                          {doc.status === 'APPROVED' && <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-green-100 text-green-700 flex items-center gap-1"><CheckCircle size={12}/> Disetujui</span>}
                          {doc.status === 'REJECTED' && <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-red-100 text-red-700 flex items-center gap-1"><XCircle size={12}/> Ditolak</span>}
                          {doc.status === 'PENDING' && <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-orange-100 text-orange-700 flex items-center gap-1"><Clock size={12}/> Ditinjau</span>}
                        </div>
                        <h3 className="font-bold text-lg text-gray-800 leading-snug">{doc.title}</h3>
                        <p className="text-sm text-gray-500 mt-1">Diupload pada: {new Date(doc.createdAt).toLocaleDateString('id-ID')}</p>
                        {doc.status === 'REJECTED' && doc.rejectReason && (
                          <div className="mt-4 p-4 bg-red-50/50 border border-red-100 rounded-xl">
                            <p className="text-xs font-bold text-red-800 mb-1.5 flex items-center gap-1.5"><AlertCircle size={14}/> Catatan dari Validator:</p>
                            <p className="text-sm text-red-700 leading-relaxed font-medium">{doc.rejectReason}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-5 md:mt-0 md:ml-6 shrink-0 flex-wrap justify-end">
                        {doc.status === 'APPROVED' && (
                          <Link href={`/document/${doc.id}`} className="px-4 py-2.5 text-sm font-bold bg-green-50 text-green-700 border border-green-100 rounded-xl hover:bg-green-600 hover:text-white transition flex items-center gap-1.5">
                            <Eye size={16} /> Lihat Karya
                          </Link>
                        )}
                        <button onClick={() => handleDeleteDoc(doc.id)} className="px-4 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition flex items-center gap-1.5">
                          <Trash2 size={16} /> Hapus
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}