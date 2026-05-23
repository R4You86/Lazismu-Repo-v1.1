// src/app/unggah/artikel/page.jsx
'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Upload, X, Plus, Calendar, Trash2, UserPlus, ArrowLeft, ShieldAlert, BookOpen, GraduationCap, Link as LinkIcon, MapPin, Presentation, Mail, Landmark } from 'lucide-react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { normalizeProdi } from '@/utils/helpers';

export default function FormArtikel() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [form, setForm] = useState({
    jenisPublikasi: 'Artikel Ilmiah', 
    judul: '', 
    penerbit: '', 
    tanggal: '',
    namaSeminar: '', 
    tempatTanggalSeminar: '', 
    jenjang: 'S1', 
    programStudi: '', 
    namaLengkap: '', 
    dosenPembimbing: '', 
    tempatPenelitian: 'Lazismu Banyumas',
    namaJurnal: '', 
    akreditasi: 'Non-Sinta', 
    tautanJurnal: '', 
    afiliasi: '', 
    namaAfiliator: '', 
    emailKorespondensi: '',
    abstrak: '', 
    latarBelakang: '', 
    rumusanMasalah: '', 
    teori: '', 
    metode: '', 
    solusi: '', 
    rangkumanHasil: '', 
    directLinkFullText: ''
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

  if (validPenulis.length === 0 || kataKunci.length === 0 || form.directLinkFullText === '') {
    Swal.fire('Data Kurang!', 'Lengkapi semua form wajib.', 'warning');
    return;
  }

  setIsLoading(true);

  // Normalisasi Prodi (dari helper yang kita buat)
  const { label: prodiLabel, slug: prodiSlug } = normalizeProdi(form.programStudi);

  // Rangkai payload sesuai dengan Prisma Schema Document yang udah kita buat
  const payload = {
    status: 'PENDING', // PERBAIKAN: SET DEFAULT KE PENDING BIAR GAK LANGSUNG MUNCUL
    kategori: 'Artikel Publikasi', // Pastikan nama variabelnya sama dengan form Laporan Penelitian yang sukses kemarin
    subCategory: form.jenisPublikasi, // Skripsi, Artikel Jurnal, dll kita map ke subCategory
    judul: form.judul,
    penulis: validPenulis,
    kataKunci: kataKunci.map(k => k.toLowerCase().trim().replace(/\s+/g, '-')),
    
    // Pemetaan data pendukung ke mapping database
    jenjang: form.jenjang,
    programStudi: prodiLabel,
    prodiSlug: prodiSlug,
    nim: form.namaLengkap, // Disimpan sementara di kolom identitas
    dosenPembimbing: form.dosenPembimbing,
    tempatPenelitian: form.tempatPenelitian,
    
    namaAfiliator: form.namaAfiliator,
    afiliasi: form.afiliasi,
    emailKorespondensi: form.emailKorespondensi,
    journalName: form.namaJurnal,
    accreditation: form.akreditasi,
    penerbit: form.penerbit,
    
    publishDate: form.tanggal,
    proofLink: form.tautanJurnal,
    directLinkFullText: form.directLinkFullText,
    
    abstract: form.abstrak,
    latarBelakang: form.latarBelakang,
    rumusanMasalah: form.rumusanMasalah,
    teori: form.teori,
    metode: form.metode,
    solusi: form.solusi,
    rangkumanHasil: form.rangkumanHasil,
  };

  try {
    // --- PROSES TEMBAK KE DATABASE ---
    const response = await fetch('/api/dokumen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      Swal.fire({
        title: 'Berhasil!',
        text: 'Data publikasi ilmiah sudah masuk ke Antrean Validator!',
        icon: 'success',
        confirmButtonColor: '#ea580c'
      }).then(() => router.push('/unggah')); // <-- UDAH DIKEMBALIKAN KE HALAMAN UNGGAH
    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Gagal menyimpan data ke database');
    }
  } catch (error) {
    Swal.fire('Error', error.message || 'Gagal terhubung ke database. Coba lagi nanti.', 'error');
  } finally {
    setIsLoading(false);
  }
};

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm font-medium text-gray-800 placeholder-gray-400";
  const labelClass = "block text-sm font-bold text-gray-700 mb-2";

  const internalFields = [
    { label: 'Latar Belakang Singkat', key: 'latarBelakang', placeholder: 'Intisari latar belakang masalah...' },
    { label: 'Rumusan Masalah / Hipotesis', key: 'rumusanMasalah', placeholder: 'Poin-poin rumusan masalah...' },
    { label: 'Landasan Teori', key: 'teori', placeholder: 'Teori utama yang digunakan...' },
    { label: 'Metode Penelitian', key: 'metode', placeholder: 'Metode yang digunakan...' },
    { label: 'Solusi / Rekomendasi', key: 'solusi', placeholder: 'Tawaran solusi atau rekomendasi...' },
    { label: 'Rangkuman Hasil', key: 'rangkumanHasil', placeholder: 'Hasil temuan utama dari riset ini...' },
  ];

  const isProsiding = form.jenisPublikasi === 'Prosiding / Seminar';

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-[72px] w-full">
        <div className="bg-gradient-to-r from-orange-700 to-orange-500 px-6 md:px-12 lg:px-20 py-10 text-white flex items-center gap-4">
          <Link href="/unggah" className="bg-white/20 p-2.5 rounded-full hover:bg-white hover:text-orange-600 transition">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Unggah Data Publikasi</h1>
            <p className="text-orange-100 text-sm mt-1">Jurnal, Prosiding, atau Karya Tulis Ilmiah lainnya</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 md:px-12 lg:px-20 py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 mb-12">
            
            {/* ZONA 1: KOLOM KIRI */}
            <div className="space-y-8">
              <div className="bg-orange-50/20 p-6 rounded-3xl border border-orange-100 space-y-6">
                <div>
                  <label className={labelClass}>Jenis Publikasi <span className="text-red-500">*</span></label>
                  <select required className={`${inputClass} font-bold text-orange-900 bg-white border-orange-200 cursor-pointer shadow-sm`} value={form.jenisPublikasi} onChange={e => setForm({...form, jenisPublikasi: e.target.value})}>
                    <option value="Artikel Ilmiah">Artikel Ilmiah</option>
                    <option value="Prosiding / Seminar">Prosiding / Seminar</option>
                    <option value="Buku / Book Chapter">Buku / Book Chapter / Lainnya</option>
                  </select>
                </div>

                {isProsiding && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
                    <div>
                      <label className={labelClass}>Nama Seminar / Konferensi <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <textarea 
                          required 
                          rows="3"
                          placeholder="Masukkan nama lengkap seminar/konferensi..." 
                          className={`${inputClass} pl-10 bg-white resize-none shadow-inner`} 
                          value={form.namaSeminar} 
                          onChange={e => setForm({...form, namaSeminar: e.target.value})} 
                        />
                        <Presentation className="absolute left-3.5 top-4 text-orange-400" size={18} />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Tempat & Tgl Pelaksanaan <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <input type="text" required placeholder="Contoh: Purwokerto, 12-13 Mei 2026" className={`${inputClass} pl-10 bg-white`} value={form.tempatTanggalSeminar} onChange={e => setForm({...form, tempatTanggalSeminar: e.target.value})} />
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400" size={16} />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className={labelClass}>Judul Publikasi <span className="text-red-500">*</span></label>
                  <textarea required rows="3" className={`${inputClass} bg-white shadow-sm`} value={form.judul} onChange={e => setForm({...form, judul: e.target.value})} />
                </div>
              </div>

              <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                <label className={labelClass}>Penulis <span className="text-red-500">*</span></label>
                <div className="space-y-4">
                  {penulis.map((p, index) => (
                    <div key={index} className="flex gap-3">
                      <input 
                        type="text" required={index===0} className={inputClass} value={p} 
                        onChange={e => handlePenulisChange(e.target.value, index)} 
                        placeholder={index === 0 ? "Penulis 1 (Utama)" : `Penulis ${index + 1}`}
                      />
                      {index > 0 && (
                        <button type="button" onClick={() => handleRemovePenulis(index)} className="p-3 text-red-500 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-colors">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={handleAddPenulis} className="mt-4 flex items-center gap-2 text-sm font-bold text-orange-600 bg-orange-50 px-5 py-2.5 rounded-xl hover:bg-orange-100 transition-colors">
                  <UserPlus size={16} /> Tambah Penulis Lain
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className={labelClass}>Kata Kunci (Keywords) <span className="text-red-500">*</span></label>
                  <div className="flex gap-3 mb-4">
                    <input type="text" className={inputClass} value={inputKeyword} onChange={e => setInputKeyword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddKeyword(e)} />
                    <button type="button" onClick={handleAddKeyword} className="bg-gray-800 text-white px-5 rounded-xl hover:bg-gray-700 transition-colors"><Plus size={20} /></button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {kataKunci.map((k, i) => (
                      <span key={i} className="bg-orange-100 text-orange-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border border-orange-200">
                        #{k} <X size={14} className="cursor-pointer hover:bg-white rounded-full p-0.5" onClick={() => handleRemoveKeyword(i)}/>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className={labelClass}>Penerbit / Instansi <span className="text-red-500">*</span></label>
                    <input type="text" required className={inputClass} value={form.penerbit} onChange={e => setForm({...form, penerbit: e.target.value})} />
                  </div>
                </div>
              </div>
            </div>

            {/* ZONA 2 & 3: KOLOM KANAN */}
            <div className="space-y-8">
              
              <div className="bg-orange-50/30 p-6 rounded-2xl border border-orange-100/50 space-y-6">
                <h3 className="text-sm font-bold text-orange-800 flex items-center gap-2 border-b border-orange-200 pb-3">
                  <GraduationCap size={18} /> Data Akademik & Penelitian
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <label className={labelClass}>Jenjang <span className="text-red-500">*</span></label>
                    <select required className={`${inputClass} cursor-pointer`} value={form.jenjang} onChange={e => setForm({...form, jenjang: e.target.value})}>
                      <option value="D1">D1</option><option value="D2">D2</option><option value="D3">D3</option><option value="D4">D4</option>
                      <option value="S1">S1</option><option value="S2">S2</option><option value="S3">S3</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className={labelClass}>Program Studi <span className="text-red-500">*</span></label>
                    <input type="text" required placeholder="Contoh: Teknik Informatika" className={inputClass} value={form.programStudi} onChange={e => setForm({...form, programStudi: e.target.value})} />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Nama Lengkap (Sesuai Identitas) <span className="text-red-500">*</span></label>
                  <input type="text" required className={inputClass} value={form.namaLengkap} onChange={e => setForm({...form, namaLengkap: e.target.value})} />
                </div>

                <div>
                  <label className={labelClass}>Dosen Pembimbing <span className="text-red-500">*</span></label>
                  <input type="text" required placeholder="Nama Lengkap dan Gelar" className={inputClass} value={form.dosenPembimbing} onChange={e => setForm({...form, dosenPembimbing: e.target.value})} />
                </div>

                <div>
                  <label className={labelClass}>Tempat Penelitian</label>
                  <input type="text" readOnly className={`${inputClass} bg-gray-200/60 text-gray-600 font-bold cursor-not-allowed border-gray-300`} value={form.tempatPenelitian} />
                  <p className="text-xs text-orange-700 mt-1 font-medium italic">Kunci: Lazismu Banyumas.</p>
                </div>
              </div>

              <div className="bg-orange-50/30 p-6 rounded-2xl border border-orange-100/50 space-y-6 shadow-sm">
                <h3 className="text-sm font-bold text-orange-800 flex items-center gap-2 border-b border-orange-200 pb-3">
                  <BookOpen size={18} /> Data Publikasi & Korespondensi
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Nama Afiliator <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <input type="text" required placeholder="Pihak terkait" className={`${inputClass} pl-10`} value={form.namaAfiliator} onChange={e => setForm({...form, namaAfiliator: e.target.value})} />
                      <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" size={16} />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Afiliasi Institusi <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <input type="text" required placeholder="Contoh: Universitas..." className={`${inputClass} pl-10`} value={form.afiliasi} onChange={e => setForm({...form, afiliasi: e.target.value})} />
                      <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" size={16} />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Email Korespondensi (Akun Upload) <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input type="email" required placeholder="Email yang didaftarkan ke jurnal" className={`${inputClass} pl-10`} value={form.emailKorespondensi} onChange={e => setForm({...form, emailKorespondensi: e.target.value})} />
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" size={16} />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Nama Jurnal / Prosiding / Buku <span className="text-red-500">*</span></label>
                  <input type="text" required placeholder="Nama platform publikasi" className={inputClass} value={form.namaJurnal} onChange={e => setForm({...form, namaJurnal: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className={labelClass}>SINTA <span className="text-red-500">*</span></label>
                    <select required className={inputClass} value={form.akreditasi} onChange={e => setForm({...form, akreditasi: e.target.value})}>
                      <option value="Non-Sinta">Non-Sinta</option>
                      <option value="Sinta 1">Sinta 1</option><option value="Sinta 2">Sinta 2</option>
                      <option value="Sinta 3">Sinta 3</option><option value="Sinta 4">Sinta 4</option>
                      <option value="Sinta 5">Sinta 5</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>Tautan DOI / URL Publikasi</label>
                    <input type="text" placeholder="Contoh: 10.1234/xyz..." className={inputClass} value={form.tautanJurnal} onChange={e => setForm({...form, tautanJurnal: e.target.value})} />
                  </div>
                </div>

                {/* PERBAIKAN: Field Tanggal Publikasi dipindah ke Zona 3 */}
                <div>
                  <label className={labelClass}>Tgl Terbit Publikasi / Pengesahan <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input type="date" required className={`${inputClass} pl-12 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full`} value={form.tanggal} onChange={e => setForm({...form, tanggal: e.target.value})} />
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div className="border-t-2 border-dashed border-gray-200 pt-12 space-y-10">
            <div>
              <label className="block text-xl font-bold text-gray-800 mb-4">Abstrak Publik <span className="text-red-500">*</span></label>
              <textarea required rows="6" className={`${inputClass} resize-none shadow-inner p-6`} value={form.abstrak} onChange={e => setForm({...form, abstrak: e.target.value})} />
            </div>

            <div className="bg-orange-50/50 border border-orange-200 rounded-3xl p-8 lg:p-12 transition-all">
              <div className="flex items-center gap-3 mb-8">
                <ShieldAlert size={28} className="text-orange-600" />
                <div>
                  <h3 className="text-xl font-bold text-orange-900">Data Internal Lazismu (Konfidensial)</h3>
                  <p className="text-sm text-orange-700 font-medium italic">Informasi ini hanya untuk arsip validator dan tidak akan dipublikasikan.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {internalFields.map((field, i) => (
                  <div key={i}>
                    <label className="block text-sm font-bold text-orange-900 mb-2">{field.label} <span className="text-red-500">*</span></label>
                    <textarea required rows="4" className={`${inputClass} border-orange-100 focus:ring-orange-500 bg-white/60`} placeholder={field.placeholder} value={form[field.key]} onChange={e => setForm({...form, [field.key]: e.target.value})} />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <label className="block text-xl font-bold text-gray-800 mb-2">Tautan Repositori Dokumen <span className="text-red-500">*</span></label>
              <div className="mb-6 text-sm text-orange-800 bg-orange-50 p-4 rounded-xl border border-orange-100 font-medium inline-block shadow-sm">
                ⚠️ Mohon masukkan <b>Direct Link</b> yang mengarah ke Repositori Kampus atau tempat dokumen fisik diunggah.
              </div>
              
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <LinkIcon className="text-orange-400" size={24} />
                </div>
                <input 
                  type="url" 
                  required 
                  placeholder="https://repository.kampusanda.ac.id/..." 
                  className={`${inputClass} pl-12 py-5 text-base border-2 border-orange-200 focus:border-orange-500 bg-white shadow-sm transition-all font-bold text-orange-900`} 
                  value={form.directLinkFullText} 
                  onChange={e => setForm({...form, directLinkFullText: e.target.value})} 
                />
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-16 mt-6">
            <button type="submit" disabled={isLoading} className={`px-20 py-5 rounded-2xl text-white font-extrabold text-xl flex gap-3 shadow-xl transition-all ${isLoading ? 'bg-gray-400' : 'bg-orange-600 hover:bg-orange-700 hover:-translate-y-1 active:scale-95'}`}>
              <Upload size={24} /> Ajukan Data Publikasi
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}