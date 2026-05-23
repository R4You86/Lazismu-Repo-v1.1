// src/app/unggah/penelitian/page.jsx
'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Upload, X, Plus, Calendar, Trash2, UserPlus, ArrowLeft, ShieldAlert, GraduationCap, Building2 } from 'lucide-react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { normalizeProdi } from '@/utils/helpers'; 

export default function FormPenelitian() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [form, setForm] = useState({
    judul: '', jenisPenelitian: 'Skripsi', jenjang: 'S1', programStudi: '', namaLengkap: '', nim: '', dosenPembimbing: '',
    penerbit: '', tanggalPengesahan: '', abstract: '', directLinkFullText: '', 
    latarBelakang: '', rumusanMasalah: '', teori: '', metode: '', solusi: '', rangkumanHasil: ''
  });

  const [penulis, setPenulis] = useState(['']); 
  const [kataKunci, setKataKunci] = useState([]);
  const [inputKeyword, setInputKeyword] = useState('');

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validPenulis = penulis.filter(p => p.trim() !== '');

    if (validPenulis.length === 0 || kataKunci.length === 0) {
      Swal.fire('Data Kurang!', 'Penulis dan Kata Kunci wajib diisi.', 'warning');
      return;
    }

    if (!form.directLinkFullText || form.directLinkFullText.trim() === '') {
      Swal.fire('Data Kurang!', 'Tautan Dokumen (Full Text) wajib diisi.', 'warning');
      return;
    }

    setIsLoading(true);

    Swal.fire({
      title: 'Mengunggah Dokumen...',
      text: 'Sedang menyimpan data laporan penelitian. Mohon tunggu...',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    try {
      const { label: prodiLabel, slug: prodiSlug } = normalizeProdi(form.programStudi);

      // PAYLOAD DATA GABUNGAN (Tanpa Upload File Fisik)
      const payload = {
        kategori: 'Laporan Penelitian',
        subCategory: form.jenisPenelitian,
        ...form,
        approvalDate: form.tanggalPengesahan ? new Date(form.tanggalPengesahan).toISOString() : null,
        programStudi: prodiLabel,
        prodiSlug: prodiSlug,
        penulis: validPenulis, 
        kataKunci: kataKunci.map(k => k.toLowerCase().trim().replace(/\s+/g, '-'))
      };

      // TEMBAK METADATA KE POSTGRESQL
      const response = await fetch('/api/dokumen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Swal.fire({
          title: 'Berhasil!',
          text: 'Laporan Penelitian berhasil diajukan.',
          icon: 'success',
          confirmButtonColor: '#2563eb' 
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

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium text-gray-800 placeholder-gray-400";
  const labelClass = "block text-sm font-bold text-gray-700 mb-2";

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Navbar />
      <main className="flex-grow pt-[72px] w-full">
        <div className="bg-gradient-to-r from-blue-900 to-blue-700 px-6 md:px-12 lg:px-20 py-10 text-white flex items-center gap-4">
          <Link href="/unggah" className="bg-white/20 p-2.5 rounded-full hover:bg-white hover:text-blue-700 transition">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Unggah Laporan Penelitian</h1>
            <p className="text-blue-100 text-sm mt-1">Skripsi, Tesis, Disertasi, dan Tugas Akhir</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 md:px-12 lg:px-20 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 mb-12">
            
            {/* KIRI */}
            <div className="space-y-8">
              <div>
                <label className={labelClass}>Judul Penelitian <span className="text-red-500">*</span></label>
                <textarea required rows="3" className={inputClass} value={form.judul} onChange={e => setForm({...form, judul: e.target.value})} />
              </div>

              <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                <label className={labelClass}>Penyusun / Peneliti <span className="text-red-500">*</span></label>
                <div className="space-y-4">
                  {penulis.map((p, index) => (
                    <div key={index} className="flex gap-3">
                      <input type="text" required={index===0} className={inputClass} value={p} onChange={e => handlePenulisChange(e.target.value, index)} placeholder={index === 0 ? "Peneliti 1 (Utama)" : `Peneliti ${index + 1}`} />
                      {index > 0 && (
                        <button type="button" onClick={() => handleRemovePenulis(index)} className="p-3 text-red-500 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-colors">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={handleAddPenulis} className="mt-4 flex items-center gap-2 text-sm font-bold text-blue-700 bg-blue-50 px-5 py-2.5 rounded-xl hover:bg-blue-100 transition-colors">
                  <UserPlus size={16} /> Tambah Peneliti Lain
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
                    <span key={i} className="bg-blue-100 text-blue-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                      #{k} <X size={14} className="cursor-pointer hover:bg-white rounded-full p-0.5" onClick={() => handleRemoveKeyword(i)}/>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* KANAN */}
            <div className="space-y-8">
              <div className="bg-blue-50/30 p-6 rounded-2xl border border-blue-100/50 space-y-6">
                <h3 className="text-sm font-bold text-blue-800 flex items-center gap-2 border-b border-blue-200 pb-3">
                  <GraduationCap size={18} /> Data Akademik
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Jenis <span className="text-red-500">*</span></label>
                    <select required className={`${inputClass} cursor-pointer`} value={form.jenisPenelitian} onChange={e => setForm({...form, jenisPenelitian: e.target.value})}>
                      <option value="Skripsi">Skripsi</option>
                      <option value="Tesis">Tesis</option>
                      <option value="Disertasi">Disertasi</option>
                      <option value="Tugas Akhir">Tugas Akhir</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Jenjang <span className="text-red-500">*</span></label>
                    <select required className={`${inputClass} cursor-pointer`} value={form.jenjang} onChange={e => setForm({...form, jenjang: e.target.value})}>
                      <option value="D1">Ahli Pratama (D1)</option><option value="D2">Ahli Muda (D2)</option><option value="D3">Ahli Madya (D3)</option><option value="D4">Sarjana Terapan (D4)</option>
                      <option value="S1">Sarjana (S1)</option><option value="S2">Magister (S2)</option><option value="S3">Doctoral (S3)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Program Studi <span className="text-red-500">*</span></label>
                    <input type="text" required placeholder="Cth: Informatika" className={inputClass} value={form.programStudi} onChange={e => setForm({...form, programStudi: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Nama Lengkap <span className="text-red-500">*</span></label>
                    <input type="text" required className={inputClass} value={form.namaLengkap} onChange={e => setForm({...form, namaLengkap: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>NIM <span className="text-red-500">*</span></label>
                    <input type="number" required className={`${inputClass} [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`} value={form.nim} onChange={e => setForm({...form, nim: e.target.value})} onWheel={(e) => e.target.blur()} />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Dosen Pembimbing <span className="text-red-500">*</span></label>
                  <input type="text" required placeholder="Nama Lengkap dan Gelar" className={inputClass} value={form.dosenPembimbing} onChange={e => setForm({...form, dosenPembimbing: e.target.value})} />
                </div>
              </div>

              <div className="bg-blue-50/30 p-6 rounded-2xl border border-blue-100/50 space-y-6">
                <h3 className="text-sm font-bold text-blue-800 flex items-center gap-2 border-b border-blue-200 pb-3">
                  <Building2 size={18} /> Publikasi Kampus
                </h3>
                <div>
                  <label className={labelClass}>Nama Kampus / Universitas <span className="text-red-500">*</span></label>
                  <input type="text" required className={inputClass} value={form.penerbit} onChange={e => setForm({...form, penerbit: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>Tgl Pengesahan <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input type="date" required className={`${inputClass} pl-12 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full`} value={form.tanggalPengesahan} onChange={e => setForm({...form, tanggalPengesahan: e.target.value})} />
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t-2 border-dashed border-gray-200 pt-12 space-y-10">
            <div>
              <label className="block text-xl font-bold text-gray-800 mb-4">Abstrak Publik <span className="text-red-500">*</span></label>
              <textarea required rows="6" className={`${inputClass} resize-none shadow-inner p-6`} value={form.abstract} onChange={e => setForm({...form, abstract: e.target.value})} />
            </div>

            <div className="bg-blue-50/50 border border-blue-200 rounded-3xl p-8 lg:p-12">
              <div className="flex items-center gap-3 mb-8">
                <ShieldAlert size={28} className="text-blue-600" />
                <div>
                  <h3 className="text-xl font-bold text-blue-900">Data Internal Lazismu (Konfidensial)</h3>
                  <p className="text-sm text-blue-700 font-medium">Data ini <span className="font-bold underline">TIDAK DITAMPILKAN</span> publik untuk menjaga hak cipta.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {[
                  { label: 'Latar Belakang', key: 'latarBelakang' }, { label: 'Rumusan Masalah', key: 'rumusanMasalah' },
                  { label: 'Landasan Teori', key: 'teori' }, { label: 'Metode Penelitian', key: 'metode' },
                  { label: 'Solusi / Rekomendasi', key: 'solusi' }, { label: 'Rangkuman Hasil', key: 'rangkumanHasil' }
                ].map((field, i) => (
                  <div key={i}>
                    <label className="block text-sm font-bold text-blue-900 mb-2">{field.label} <span className="text-red-500">*</span></label>
                    <textarea required rows="4" className={`${inputClass} border-blue-100 focus:ring-blue-500`} value={form[field.key]} onChange={e => setForm({...form, [field.key]: e.target.value})} />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <label className="block text-xl font-bold text-gray-800 mb-2">Tautan Dokumen (Full Text Repo) <span className="text-red-500">*</span></label>
              <div className="mb-6 text-sm text-blue-800 bg-blue-50 p-4 rounded-xl border border-blue-100 font-medium inline-block">
                💡 Masukkan link URL repositori kampus tempat file laporan lengkap Anda tersimpan.
              </div>
              <input 
                type="url" required
                placeholder="Contoh: https://repository.ump.ac.id/view/..." 
                value={form.directLinkFullText}
                onChange={(e) => setForm({...form, directLinkFullText: e.target.value})}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-center pt-12 mt-6">
            <button type="submit" disabled={isLoading} className={`px-12 py-5 rounded-2xl text-white font-extrabold text-lg flex gap-3 shadow-xl ${isLoading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-1 transition-transform'}`}>
              <Upload size={24} /> Ajukan Laporan Penelitian
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}