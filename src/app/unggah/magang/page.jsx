// src/app/unggah/magang/page.jsx
'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Upload, X, Plus, FileText, CheckCircle, Calendar, Trash2, UserPlus, ArrowLeft, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { normalizeProdi } from '@/utils/helpers'; // Helper normalisasi

export default function FormMagang() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [form, setForm] = useState({
    jenisMagang: 'Magang Kampus',
    judul: '', 
    nim: '', 
    programStudi: '', 
    companyName: 'Lazismu Banyumas', 
    supervisor: '', 
    fieldSupervisor: '', 
    penerbit: '', 
    tanggalMulai: '', 
    tanggalSelesai: '', 
    tanggalPengesahan: '',
    abstrak: ''
  });

  const [penulis, setPenulis] = useState(['']); 
  const [kataKunci, setKataKunci] = useState([]);
  const [inputKeyword, setInputKeyword] = useState('');
  
  const [fileFullText, setFileFullText] = useState(null);
  const [publikasiFiles, setPublikasiFiles] = useState([{ id: Date.now(), nama: '', file: null }]);

  const handleAddPenulis = () => setPenulis([...penulis, '']);
  const handleRemovePenulis = (index) => {
    const newPenulis = [...penulis];
    newPenulis.splice(index, 1);
    setPenulis(newPenulis);
  };
  const handlePenulisChange = (text, index) => {
    const newPenulis = [...penulis];
    newPenulis[index] = text;
    setPenulis(newPenulis);
  };

  const handleAddKeyword = (e) => {
    e.preventDefault();
    if (inputKeyword.trim() !== '' && !kataKunci.includes(inputKeyword.trim())) {
      setKataKunci([...kataKunci, inputKeyword.trim()]);
      setInputKeyword('');
    }
  };
  const handleRemoveKeyword = (index) => setKataKunci(kataKunci.filter((_, i) => i !== index));

  const handleFullTextChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        Swal.fire('Format Salah!', 'Hanya boleh upload file .pdf ya!', 'error');
        e.target.value = null; 
      } else {
        setFileFullText(file);
      }
    }
  };

  const handleAddPublikasi = () => setPublikasiFiles([...publikasiFiles, { id: Date.now(), nama: '', file: null }]);
  const handleRemovePublikasi = (id) => setPublikasiFiles(publikasiFiles.filter(p => p.id !== id));
  const handlePublikasiNameChange = (id, text) => setPublikasiFiles(publikasiFiles.map(p => p.id === id ? { ...p, nama: text } : p));
  const handlePublikasiFileChange = (id, e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        Swal.fire('Format Salah!', 'Hanya boleh file .pdf!', 'error');
        e.target.value = null; 
      } else {
        setPublikasiFiles(publikasiFiles.map(p => p.id === id ? { ...p, file } : p));
      }
    }
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    const validPenulis = penulis.filter(p => p.trim() !== '');
    const isPublikasiValid = publikasiFiles.every(p => p.nama.trim() !== '' && p.file !== null);

    if (validPenulis.length === 0 || kataKunci.length === 0 || !fileFullText || !isPublikasiValid) {
      Swal.fire('Data Kurang!', 'Lengkapi semua form, data penulis, kata kunci, dan file PDF.', 'warning');
      return;
    }

    // Validasi Ekstra Tanggal Mulai vs Tanggal Selesai
    if (new Date(form.tanggalMulai) > new Date(form.tanggalSelesai)) {
      Swal.fire('Tanggal Rancu!', 'Tanggal Mulai tidak boleh melewati Tanggal Selesai Magang.', 'error');
      return;
    }

    if (new Date(form.tanggalPengesahan) < new Date(form.tanggalMulai)) {
      Swal.fire('Tanggal Rancu!', 'Tanggal Pengesahan tidak boleh lebih awal dari Tanggal Mulai Magang.', 'error');
      return;
    }

    setIsLoading(true);

    // Tambahin SweetAlert loading karena proses upload PDF lumayan makan waktu
    Swal.fire({
      title: 'Mengunggah Dokumen...',
      text: 'Sedang menyimpan file PDF ke Google Drive. Mohon tunggu...',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    try {
      // 1. FUNGSI SAKTI BUAT NGE-UPLOAD KE DRIVE
      const uploadFileToDriveAPI = async (file) => {
        if (!file) return null;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('fileName', file.name);
        
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!res.ok) throw new Error(`Gagal upload file ${file.name}`);
        const data = await res.json();
        // Return object berisi nama dan link dari Drive
        return { name: file.name, link: data.link };
      };

      // 2. Upload file Full Text Internal ke Drive
      const fullTextData = await uploadFileToDriveAPI(fileFullText);

      // 3. Upload semua file Publikasi secara massal
      const publikasiData = await Promise.all(
        publikasiFiles.map(async (pub) => {
          const uploadedFile = await uploadFileToDriveAPI(pub.file);
          return {
            namaBagian: pub.nama,
            fileName: uploadedFile.name,
            link: uploadedFile.link // Sekarang dapet link aslinya!
          };
        })
      );

      const { label: prodiLabel, slug: prodiSlug } = normalizeProdi(form.programStudi);

      // 4. BUNGKUS PAYLOAD (Sekarang fileNames udah berisi link dari Drive)
      const payload = {
        kategori: 'Laporan Magang',
        subCategory: form.jenisMagang, 
        judul: form.judul,
        penulis: validPenulis, 
        kataKunci: kataKunci.map(k => k.toLowerCase().trim().replace(/\s+/g, '-')), 
        
        nim: form.nim,
        programStudi: form.jenisMagang === 'Magang Kampus' ? prodiLabel : null,
        prodiSlug: form.jenisMagang === 'Magang Kampus' ? prodiSlug : null,
        
        tempatPenelitian: form.companyName, 
        dosenPembimbing: form.supervisor,
        pembimbingLapangan: form.fieldSupervisor,
        penerbit: form.penerbit, 
        
        publishDate: form.tanggalSelesai ? new Date(form.tanggalSelesai).toISOString() : null, 
        approvalDate: form.tanggalPengesahan ? new Date(form.tanggalPengesahan).toISOString() : null,
        
        abstract: form.abstrak,
        status: 'PENDING',
        
        fileNames: {
          fullTextInternal: fullTextData, // Masuk {name, link}
          publikasi: publikasiData,       // Masuk [{namaBagian, fileName, link}]
          tanggalMulaiMagang: form.tanggalMulai,
          tanggalSelesaiMagang: form.tanggalSelesai
        }
      };

      // 5. Tembak ke database PostgreSQL
      const response = await fetch('/api/dokumen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Swal.fire({
          title: 'Berhasil!',
          text: 'Laporan magang dan PDF berhasil diajukan ke antrean.',
          icon: 'success',
          confirmButtonColor: '#16a34a' 
        }).then(() => router.push('/unggah'));
      } else {
        const err = await response.json();
        throw new Error(err.message || 'Gagal menyimpan data');
      }
    } catch (error) {
      Swal.fire('Error', error.message || 'Gagal terhubung ke server.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-sm font-medium text-gray-800 placeholder-gray-400";
  const labelClass = "block text-sm font-bold text-gray-700 mb-2";

  const isKampus = form.jenisMagang === 'Magang Kampus';
  const isSekolah = form.jenisMagang === 'Magang Sekolah';
  const isMandiri = form.jenisMagang === 'Magang Mandiri';

  const penulisLabel = isMandiri ? 'Nama Penulis' : isSekolah ? 'Penyusun (Siswa/Siswi)' : 'Penyusun (Mahasiswa)';
  const identitasLabel = isMandiri ? 'Nama Lengkap / NIK' : isSekolah ? 'NIS / NISN' : 'NIM Mahasiswa';
  const pembimbingLabel = isMandiri ? 'Pembimbing / Mentor (Opsional)' : isSekolah ? 'Guru Pembimbing' : 'Dosen Pembimbing';
  const institusiLabel = isMandiri ? 'Asal Instansi / Pribadi' : isSekolah ? 'Asal Sekolah' : 'Asal Kampus / Universitas';

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Navbar />
      <main className="flex-grow pt-[72px] w-full">
        <div className="bg-gradient-to-r from-green-800 to-green-600 px-6 md:px-12 lg:px-20 py-10 text-white flex items-center gap-4">
          <Link href="/unggah" className="bg-white/20 p-2.5 rounded-full hover:bg-white hover:text-green-700 transition">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Unggah Laporan Magang</h1>
            <p className="text-green-100 text-sm mt-1">Laporan Magang, Kerja Praktik, atau PKL</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 md:px-12 lg:px-20 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 mb-12">
            
            <div className="space-y-8">
              <div>
                <label className={labelClass}>Jenis Magang <span className="text-red-500">*</span></label>
                <select className={`${inputClass} cursor-pointer font-bold text-green-800 bg-green-50/50 border-green-200`} value={form.jenisMagang} onChange={e => setForm({...form, jenisMagang: e.target.value})}>
                  <option value="Magang Kampus">Magang Kampus (Mahasiswa)</option>
                  <option value="Magang Sekolah">Magang Sekolah (SMK / SMA)</option>
                  <option value="Magang Mandiri">Magang Mandiri / Umum</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Judul Laporan Magang <span className="text-red-500">*</span></label>
                <textarea required rows="3" className={inputClass} value={form.judul} onChange={e => setForm({...form, judul: e.target.value})} />
              </div>

              <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                <label className={labelClass}>{penulisLabel} <span className="text-red-500">*</span></label>
                <div className="space-y-4">
                  {penulis.map((p, index) => (
                    <div key={index} className="flex gap-3">
                      <input type="text" required={index===0} className={inputClass} value={p} onChange={e => handlePenulisChange(e.target.value, index)} placeholder={index === 0 ? `${isMandiri ? 'Penulis' : 'Penyusun'} 1 (Utama)` : `${isMandiri ? 'Penulis' : 'Penyusun'} ${index + 1}`} />
                      {index > 0 && (
                        <button type="button" onClick={() => handleRemovePenulis(index)} className="p-3 text-red-500 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-colors">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={handleAddPenulis} className="mt-4 flex items-center gap-2 text-sm font-bold text-green-700 bg-green-50 px-5 py-2.5 rounded-xl hover:bg-green-100 transition-colors">
                  <UserPlus size={16} /> Tambah {isMandiri ? 'Penulis' : 'Penyusun'}
                </button>
              </div>

              <div>
                <label className={labelClass}>Kata Kunci (Keywords) <span className="text-red-500">*</span></label>
                <div className="flex gap-3 mb-4">
                  <input type="text" className={inputClass} value={inputKeyword} onChange={e => setInputKeyword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddKeyword(e)} />
                  <button type="button" onClick={handleAddKeyword} className="bg-gray-800 text-white px-5 rounded-xl hover:bg-gray-700"><Plus size={20} /></button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {kataKunci.map((k, i) => (
                    <span key={i} className="bg-green-100 text-green-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border border-green-200">
                      #{k} <X size={14} className="cursor-pointer hover:bg-white rounded-full p-0.5" onClick={() => handleRemoveKeyword(i)}/>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-green-50/30 p-6 rounded-2xl border border-green-100/50 space-y-6">
                <div>
                  <label className={labelClass}>Tempat Magang / Instansi</label>
                  <input type="text" readOnly className={`${inputClass} bg-gray-200/60 text-gray-600 font-bold cursor-not-allowed border-gray-300`} value={form.companyName} />
                  <p className="text-xs text-green-700 mt-1 font-medium italic">Otomatis terisi: Lazismu Banyumas.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{identitasLabel} <span className="text-red-500">*</span></label>
                    <input 
                      type={isMandiri ? "text" : "number"} 
                      required 
                      className={`${inputClass} [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`} 
                      value={form.nim} 
                      onChange={e => setForm({...form, nim: e.target.value})} 
                      onWheel={(e) => e.target.blur()}
                    />
                  </div>
                  {isKampus && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                      <label className={labelClass}>Program Studi <span className="text-red-500">*</span></label>
                      <input type="text" required placeholder="Contoh: Teknik Informatika" className={inputClass} value={form.programStudi} onChange={e => setForm({...form, programStudi: e.target.value})} />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{pembimbingLabel} {!isMandiri && <span className="text-red-500">*</span>}</label>
                    <input type="text" required={!isMandiri} placeholder={isMandiri ? "Mentor" : "Pembimbing Instansi Pendidikan"} className={inputClass} value={form.supervisor} onChange={e => setForm({...form, supervisor: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>Pembimbing Lapangan <span className="text-red-500">*</span></label>
                    <input type="text" required placeholder="Dari Lazismu" className={inputClass} value={form.fieldSupervisor} onChange={e => setForm({...form, fieldSupervisor: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>{institusiLabel} <span className="text-red-500">*</span></label>
                  <input type="text" required className={inputClass} value={form.penerbit} onChange={e => setForm({...form, penerbit: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>Tgl Pengesahan <span className="text-red-500">*</span></label>
                  <div className="relative">
                    {/* PERBAIKAN: Pasang min atribut biar user ga bisa asal klik tanggal di kalender */}
                    <input 
                      type="date" 
                      required 
                      min={form.tanggalMulai || undefined}
                      className={`${inputClass} pl-10 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full`} 
                      value={form.tanggalPengesahan} 
                      onChange={e => setForm({...form, tanggalPengesahan: e.target.value})} 
                    />
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <label className={labelClass}>Tgl Mulai - Tgl Selesai Magang <span className="text-red-500">*</span></label>
                  <div className="flex items-center gap-2">
                    <div className="relative w-full">
                      <input 
                        type="date" 
                        required 
                        max={form.tanggalSelesai || undefined} 
                        className={`${inputClass} pl-10 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full`} 
                        value={form.tanggalMulai} 
                        onChange={e => setForm({...form, tanggalMulai: e.target.value})} 
                      />
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>
                    <span className="text-gray-400 font-bold">-</span>
                    <div className="relative w-full">
                      <input 
                        type="date" 
                        required 
                        min={form.tanggalMulai || undefined} 
                        className={`${inputClass} pl-10 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full`} 
                        value={form.tanggalSelesai} 
                        onChange={e => setForm({...form, tanggalSelesai: e.target.value})} 
                      />
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t-2 border-dashed border-gray-200 pt-12 space-y-10">
            <div>
              <label className="block text-xl font-bold text-gray-800 mb-4">Abstrak / Ringkasan Magang <span className="text-red-500">*</span></label>
              <textarea required rows="6" className={`${inputClass} resize-none shadow-inner p-6`} value={form.abstrak} onChange={e => setForm({...form, abstrak: e.target.value})} />
            </div>

            <div className="bg-green-50/50 border border-green-200 rounded-3xl p-8 lg:p-12 relative overflow-hidden">
              <div className="flex items-center gap-3 mb-8">
                <ShieldAlert size={28} className="text-green-600" />
                <div>
                  <h3 className="text-xl font-bold text-green-900">Dokumen Internal (Full Text) <span className="text-red-500">*</span></h3>
                  <p className="text-sm text-green-700 font-medium italic">File utuh ini tidak akan dipublikasikan ke umum.</p>
                </div>
              </div>
              <div className="border-2 border-dashed border-green-300 rounded-3xl p-10 text-center hover:bg-white transition-colors cursor-pointer relative bg-white/50 group">
                <input type="file" accept="application/pdf" onChange={handleFullTextChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" required />
                {fileFullText ? (
                  <div className="flex flex-col items-center text-green-700">
                    <CheckCircle size={48} className="mb-4" />
                    <p className="font-extrabold text-xl">{fileFullText.name}</p>
                    <p className="text-xs font-bold bg-green-100 px-4 py-2 rounded-full mt-4">Ubah File Internal</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-gray-400 group-hover:text-green-600 transition-colors">
                    <FileText size={48} className="mb-4" />
                    <p className="font-bold text-gray-700 text-lg">Upload Laporan Utuh (PDF)</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4">
              <label className="block text-xl font-bold text-gray-800 mb-2">Dokumen Publikasi <span className="text-red-500">*</span></label>
              <p className="mb-6 text-sm text-red-800 bg-red-50 p-4 rounded-xl border border-red-100 font-medium inline-block">
                ⚠️ Mohon unggah bagian laporan yang aman dipublikasikan (contoh: Cover, Bab 1, Bab 2).
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {publikasiFiles.map((pub, index) => (
                  <div key={pub.id} className="relative border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:bg-green-50 hover:border-green-400 transition-colors bg-gray-50/50 flex flex-col items-center justify-center min-h-[240px] group">
                    {index > 0 && (
                      <button type="button" onClick={() => handleRemovePublikasi(pub.id)} className="absolute top-3 right-3 text-red-400 hover:text-red-600 p-1.5 z-20"><Trash2 size={18} /></button>
                    )}
                    <input type="text" placeholder="Ketik Disini (contoh: Cover, Bab 1, Bab 2, dll)" className="w-full text-center text-sm font-bold border-b-2 border-gray-300 bg-transparent mb-6 pb-2 focus:border-green-500 outline-none text-gray-800" value={pub.nama} onChange={(e) => handlePublikasiNameChange(pub.id, e.target.value)} required />
                    <input type="file" accept="application/pdf" onChange={(e) => handlePublikasiFileChange(pub.id, e)} className="absolute inset-0 top-[70px] w-full h-[calc(100%-70px)] opacity-0 cursor-pointer z-10"/>
                    {pub.file ? (
                      <div className="flex flex-col items-center text-green-700 w-full mt-2">
                        <CheckCircle size={32} className="mb-2 text-green-500" />
                        <p className="font-bold text-[10px] line-clamp-2 px-2">{pub.file.name}</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-gray-400 group-hover:text-green-600 transition-colors mt-2">
                        <FileText size={32} className="mb-2" />
                        <p className="text-[10px] font-medium">Klik pilih PDF</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={handleAddPublikasi} className="mt-6 flex items-center gap-2 text-sm font-bold text-green-700 bg-green-50 border border-green-200 px-6 py-3 rounded-xl hover:bg-green-100 transition-shadow">
                <Plus size={18} /> Tambah Kolom Publikasi
              </button>
            </div>
          </div>

          <div className="flex justify-center pt-12 mt-6 border-t-2 border-dashed border-gray-200">
            <button type="submit" disabled={isLoading} className="px-12 py-5 rounded-2xl text-white font-extrabold text-lg flex gap-3 shadow-xl bg-green-600 hover:bg-green-700 hover:-translate-y-1 transition-all disabled:bg-gray-400">
              <Upload size={24} /> Ajukan Laporan Magang
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}