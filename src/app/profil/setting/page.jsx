// app/profil/setting/page.jsx
'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { User, FileText, ArrowLeft, LogOut, Camera, Save, Edit, Trash2, CheckCircle, Clock } from 'lucide-react';
import Swal from 'sweetalert2';
import Link from 'next/link';

export default function SettingProfile() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('profil');
  const [isLoading, setIsLoading] = useState(false);

  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    pendidikan: '',
    namaGelar: '',
  });

  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  // State Dokumen sekarang dibikin array kosong (nggak pakai data dummy lagi)
  const [myDocs, setMyDocs] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setProfile(prev => ({
            ...prev,
            fullName: data.fullName || '',
            email: data.email || '',
            phone: data.phone || ''
          }));
          
          // MASUKIN DATA DOKUMEN REAL DARI DATABASE
          if (data.documents) {
            setMyDocs(data.documents);
          }
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Error fetch data');
      }
    };
    fetchUserData();
  }, [router]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 512000) {
        Swal.fire('Kegedean Bos!', 'Maksimal ukuran foto 500KB ya.', 'error');
        e.target.value = null;
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      Swal.fire({
        title: 'Tersimpan!',
        text: 'Profil berhasil diperbarui. Foto disimpan ke Drive.',
        icon: 'success',
        confirmButtonColor: '#15803d'
      });
      setIsLoading(false);
    }, 1500);
  };

  const handleDeleteDoc = async (id) => {
    Swal.fire({
      title: 'Hapus Dokumen?',
      text: "Data yang dihapus nggak bisa dibalikin lagi lho!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Ya, Hapus!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        // Logika hapus ke backend nanti ditaruh di sini
        setMyDocs(myDocs.filter(doc => doc.id !== id));
        Swal.fire('Terhapus!', 'Dokumen berhasil dihapus.', 'success');
      }
    });
  };

  const handleEditDoc = (id) => {
    Swal.fire('Fitur Edit', `Nanti akan diarahkan ke form edit.`, 'info');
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

  const isKuliah = ['S1', 'S2', 'S3'].includes(profile.pendidikan);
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
          
          <button 
            onClick={() => setActiveTab('unggahan')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'unggahan' ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
          >
            <FileText size={18} /> Dokumen Unggahan
          </button>
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-2 bg-gray-50/50">
          <Link href="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">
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
          
          {/* TAB 1: PROFIL */}
          {activeTab === 'profil' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
              <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Profil Saya</h1>
              </div>

              <form onSubmit={handleSaveProfile} className="p-8">
                <div className="flex flex-col items-center mb-10 pb-8 border-b border-gray-100">
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current.click()}>
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100 flex items-center justify-center relative">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User size={64} className="text-gray-300" />
                      )}
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera size={32} className="text-white" />
                      </div>
                    </div>
                  </div>
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/jpg" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handlePhotoChange}
                  />
                  <p className="mt-4 font-bold text-gray-700">Foto Profil</p>
                  <p className="text-xs text-gray-500 mt-1">Maksimal 500KB (Disimpan ke Drive)</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Nama Panggilan / Username</label>
                    <input type="text" className={inputClass} value={profile.fullName} onChange={e => setProfile({...profile, fullName: e.target.value})} required/>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Alamat Email</label>
                    <input type="email" className={`${inputClass} bg-gray-100 text-gray-500 cursor-not-allowed`} value={profile.email} readOnly title="Email tidak bisa diubah"/>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Nomor HP/WA</label>
                    <input type="text" className={inputClass} value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} required/>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Pendidikan Terakhir</label>
                    <select 
                      className={`${inputClass} cursor-pointer`}
                      value={profile.pendidikan}
                      onChange={e => setProfile({...profile, pendidikan: e.target.value})}
                    >
                      <option value="" disabled>-- Pilih Tingkat --</option>
                      <option value="SD">SD Sederajat</option>
                      <option value="SMP">SMP Sederajat</option>
                      <option value="SMA">SMA Sederajat</option>
                      <option value="D3">Diploma 3 (D3)</option>
                      <option value="S1">Sarjana (S1)</option>
                      <option value="S2">Magister (S2)</option>
                      <option value="S3">Doktor (S3)</option>
                    </select>
                  </div>

                  {isKuliah && (
                    <div className="md:col-span-2 animate-fade-in">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap beserta Gelar Akademik</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: Budi Santoso, S.Kom., M.T."
                        className={inputClass} 
                        value={profile.namaGelar} 
                        onChange={e => setProfile({...profile, namaGelar: e.target.value})} 
                      />
                      <p className="text-xs text-blue-600 mt-2">*Ketik sesuai penulisan gelar yang benar (Bebas besar kecil hurufnya).</p>
                    </div>
                  )}
                </div>

                <div className="mt-10 flex justify-end">
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition shadow-md active:scale-95"
                  >
                    <Save size={18} /> {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: UNGGAHAN SAYA */}
          {activeTab === 'unggahan' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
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
                    <div key={doc.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 border border-gray-200 rounded-2xl hover:border-green-300 hover:shadow-sm transition bg-white">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-gray-100 text-gray-600">ID: {doc.codeId.substring(0, 8).toUpperCase()}</span>
                          {doc.status === 'APPROVED' ? (
                            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-green-100 text-green-700 flex items-center gap-1"><CheckCircle size={12}/> Disetujui</span>
                          ) : (
                            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-orange-100 text-orange-700 flex items-center gap-1"><Clock size={12}/> Ditinjau</span>
                          )}
                        </div>
                        <h3 className="font-bold text-lg text-gray-800">{doc.title}</h3>
                        {/* Format Tanggal Otomatis ke Indonesia */}
                        <p className="text-sm text-gray-500 mt-1">
                          Diupload pada: {new Date(doc.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 mt-4 md:mt-0">
                        <button 
                          onClick={() => handleEditDoc(doc.id)}
                          className="px-4 py-2 text-sm font-bold bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition flex items-center gap-1.5"
                        >
                          <Edit size={16} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="px-4 py-2 text-sm font-bold bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition flex items-center gap-1.5"
                        >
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