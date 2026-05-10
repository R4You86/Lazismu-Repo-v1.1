// src/app/unggah/page.jsx
'use client';
import { useState, useRef } from 'react';
import Navbar from '@/components/Navbar';
import { Upload, X, Plus, FileText, CheckCircle, Info, Calendar, Trash2, UserPlus, Quote, Copy } from 'lucide-react';
import Swal from 'sweetalert2';

export default function UnggahDokumen() {
  const [isLoading, setIsLoading] = useState(false);
  const citationRef = useRef(null); // Buat fitur copy ke clipboard
  
  const [form, setForm] = useState({
    kategori: 'Skripsi',
    judul: '',
    namaKampus: '',
    namaJurnal: '',
    akreditasi: '',
    penerbit: '', 
    tanggal: '',
    abstrak: '',
    tautanBukti: ''
  });

  const [penulis, setPenulis] = useState(['']); 
  const [kataKunci, setKataKunci] = useState([]);
  const [inputKeyword, setInputKeyword] = useState('');
  const [filePdf, setFilePdf] = useState(null);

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
    if (inputKeyword.trim() !== '') {
      if (!kataKunci.includes(inputKeyword.trim())) {
        setKataKunci([...kataKunci, inputKeyword.trim()]);
      }
      setInputKeyword('');
    }
  };
  
  const handleRemoveKeyword = (index) => {
    setKataKunci(kataKunci.filter((_, i) => i !== index));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        Swal.fire('Format Salah!', 'Hanya boleh upload file .pdf ya bos!', 'error');
        e.target.value = null; 
        setFilePdf(null);
      } else {
        setFilePdf(file);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validPenulis = penulis.filter(p => p.trim() !== '');

    if (validPenulis.length === 0 || kataKunci.length === 0 || !filePdf) {
      Swal.fire('Data Kurang!', 'Pastikan Penulis, Kata Kunci, dan File PDF sudah diisi lengkap.', 'warning');
      return;
    }

    setIsLoading(true);

    const normalizedKeywords = kataKunci.map(keyword => 
      keyword.toLowerCase().trim().replace(/\s+/g, '-')
    );

    let tautanFinal = form.tautanBukti.trim();
    if (tautanFinal.startsWith('10.')) {
      tautanFinal = `https://doi.org/${tautanFinal}`;
    }

    const payload = {
      ...form,
      penulis: validPenulis, 
      kataKunci: normalizedKeywords, 
      tautanBukti: tautanFinal, 
      fileName: filePdf.name
    };

    console.log("Data bersih siap kirim:", payload);

    setTimeout(() => {
      Swal.fire({
        title: 'Berhasil!',
        text: 'Dokumen Anda berhasil dikirim dan sedang ditinjau kurator.',
        icon: 'success',
        confirmButtonColor: '#15803d'
      });
      setIsLoading(false);
    }, 1500);
  };

  // --- LOGIKA GENERATOR SITASI (APA Style 7th Edition) ---
  const generateCitation = () => {
    // 1. Format Penulis (Contoh: Budi Santoso -> Santoso, B.)
    const validPenulis = penulis.filter(p => p.trim() !== '');
    let authorString = 'Penulis';
    
    if (validPenulis.length > 0) {
      const formattedAuthors = validPenulis.map(p => {
        const parts = p.trim().split(' ');
        if (parts.length === 1) return parts[0]; // Kalau cuma 1 kata
        const last = parts.pop();
        const initials = parts.map(n => n.charAt(0).toUpperCase() + '.').join(' ');
        return `${last}, ${initials}`;
      });

      if (formattedAuthors.length === 1) {
        authorString = formattedAuthors[0];
      } else if (formattedAuthors.length === 2) {
        authorString = `${formattedAuthors[0]}, & ${formattedAuthors[1]}`;
      } else {
        const lastAuthor = formattedAuthors.pop();
        authorString = `${formattedAuthors.join(', ')}, & ${lastAuthor}`;
      }
    }

    // 2. Format Tahun
    const year = form.tanggal ? new Date(form.tanggal).getFullYear() : 'Tahun';
    
    // 3. Format Judul & Link
    const title = form.judul || 'Judul Dokumen';
    let link = form.tautanBukti || 'https://...';
    if (link.startsWith('10.')) link = `https://doi.org/${link}`;

    // 4. Susun Format sesuai Kategori
    if (form.kategori === 'Skripsi') {
      const campus = form.namaKampus || 'Nama Institusi';
      return (
        <span>
          {authorString}. ({year}). <i>{title}</i> [Skripsi]. {campus}. {link}
        </span>
      );
    } else {
      const journal = form.namaJurnal || 'Nama Jurnal';
      const publisher = form.penerbit ? `${form.penerbit}. ` : '';
      return (
        <span>
          {authorString}. ({year}). {title}. <i>{journal}</i>. {publisher}{link}
        </span>
      );
    }
  };

  const handleCopyCitation = () => {
    if (citationRef.current) {
      navigator.clipboard.writeText(citationRef.current.innerText);
      Swal.fire({
        title: 'Tersalin!',
        text: 'Format sitasi disalin ke clipboard.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none text-sm font-medium text-gray-800 placeholder-gray-400";
  const labelClass = "block text-sm font-bold text-gray-700 mb-2";

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-[72px] w-full">
        <div className="w-full bg-white">
          
          <div className="bg-gradient-to-r from-green-900 to-green-700 px-8 md:px-16 lg:px-24 py-12 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-3xl font-extrabold flex items-center gap-3 tracking-tight">
                <Upload size={28} className="text-orange-400"/> Unggah Dokumen
              </h1>
              <p className="text-green-100 mt-3 text-base max-w-3xl leading-relaxed">
                Lengkapi metadata dengan teliti. Data yang akurat akan mempermudah indeksasi dan pencarian dokumen di repositori Lazismu.
              </p>
            </div>
            <div className="absolute -top-20 -right-10 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
          </div>

          <form onSubmit={handleSubmit} className="px-8 md:px-16 lg:px-24 py-12">
            
            {/* GRID ATAS: Metadata Dasar */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 mb-12">
              
              {/* KOLOM KIRI */}
              <div className="space-y-8">
                <div>
                  <label className={labelClass}>Kategori Dokumen <span className="text-red-500">*</span></label>
                  <select 
                    required
                    className={`${inputClass} cursor-pointer`}
                    value={form.kategori}
                    onChange={(e) => setForm({...form, kategori: e.target.value})}
                  >
                    <option value="Skripsi">Skripsi</option>
                    <option value="Artikel Ilmiah">Artikel Ilmiah</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Judul Lengkap <span className="text-red-500">*</span></label>
                  <textarea 
                    required rows="3"
                    placeholder="Contoh: Analisis Sentimen Masyarakat Terhadap..."
                    className={`${inputClass} resize-none leading-relaxed`}
                    value={form.judul}
                    onChange={(e) => setForm({...form, judul: e.target.value})}
                  />
                </div>

                <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                  <label className={labelClass}>Penulis / Penyusun <span className="text-red-500">*</span></label>
                  <div className="space-y-4">
                    {penulis.map((p, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <input 
                          type="text" 
                          required={index === 0} 
                          placeholder={index === 0 ? "Nama Penulis Utama" : `Nama Penulis ${index + 1}`}
                          className={inputClass}
                          value={p}
                          onChange={(e) => handlePenulisChange(e.target.value, index)}
                        />
                        {index > 0 && (
                          <button 
                            type="button" 
                            onClick={() => handleRemovePenulis(index)}
                            className="p-3 text-red-500 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-colors shrink-0"
                            title="Hapus Penulis"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button 
                    type="button" 
                    onClick={handleAddPenulis} 
                    className="mt-5 flex items-center gap-2 text-sm font-bold text-green-700 hover:text-green-800 transition bg-green-50 px-5 py-2.5 rounded-xl w-fit"
                  >
                    <UserPlus size={16} /> Tambah Penulis Lain
                  </button>
                </div>
              </div>

              {/* KOLOM KANAN */}
              <div className="space-y-8">
                {form.kategori === 'Skripsi' ? (
                  <div className="animate-fade-in">
                    <label className={labelClass}>Nama Kampus / Universitas <span className="text-red-500">*</span></label>
                    <input 
                      type="text" required
                      placeholder="Contoh: Universitas Muhammadiyah Purwokerto"
                      className={inputClass}
                      value={form.namaKampus}
                      onChange={(e) => setForm({...form, namaKampus: e.target.value})}
                    />
                  </div>
                ) : (
                  <div className="animate-fade-in space-y-8">
                    <div>
                      <label className={labelClass}>Nama Jurnal Publikasi <span className="text-red-500">*</span></label>
                      <input 
                        type="text" required
                        placeholder="Contoh: Jurnal Ekonomi Syariah"
                        className={inputClass}
                        value={form.namaJurnal}
                        onChange={(e) => setForm({...form, namaJurnal: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tingkat Akreditasi SINTA <span className="text-red-500">*</span></label>
                      <select 
                        required // <-- Tambahin required
                        className={`${inputClass} bg-blue-50/50 border-blue-200 text-blue-900 cursor-pointer`}
                        value={form.akreditasi}
                        onChange={(e) => setForm({...form, akreditasi: e.target.value})}
                      >
                        {/* Tambahin opsi kosong biar user wajib ngeklik */}
                        <option value="" disabled>-- Pilih Akreditasi --</option>
                        <option value="Non-Sinta">Non-Sinta</option>
                        <option value="Sinta 1">Sinta 1</option>
                        <option value="Sinta 2">Sinta 2</option>
                        <option value="Sinta 3">Sinta 3</option>
                        <option value="Sinta 4">Sinta 4</option>
                        <option value="Sinta 5">Sinta 5</option>
                        <option value="Sinta 6">Sinta 6</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className={labelClass}>Kata Kunci (Keywords) <span className="text-red-500">*</span></label>
                  <div className="flex gap-3 mb-4">
                    <input 
                      type="text" 
                      placeholder="Ketik kata kunci lalu tekan Enter"
                      className={inputClass}
                      value={inputKeyword}
                      onChange={(e) => setInputKeyword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword(e)}
                    />
                    <button type="button" onClick={handleAddKeyword} className="bg-gray-800 text-white px-5 py-3 rounded-xl hover:bg-gray-700 transition shrink-0">
                      <Plus size={20} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {kataKunci.length === 0 && <span className="text-xs text-gray-400 italic">Belum ada kata kunci...</span>}
                    {kataKunci.map((k, i) => (
                      <span key={i} className="bg-green-100 text-green-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm border border-green-200">
                        #{k} <X size={14} className="cursor-pointer hover:text-red-600 bg-white rounded-full p-0.5" onClick={() => handleRemoveKeyword(i)}/>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className={labelClass}>Penerbit <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required // <-- Tambahin required
                      placeholder="Contoh: Lazismu / Nama Penerbit"
                      className={inputClass}
                      value={form.penerbit}
                      onChange={(e) => setForm({...form, penerbit: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Tgl Pengesahan <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <input 
                        type="date" required
                        className={`${inputClass} pl-12 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full`}
                        value={form.tanggal}
                        onChange={(e) => setForm({...form, tanggal: e.target.value})}
                      />
                      <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Tautan Bukti (DOI / URL) <span className="text-red-500">*</span></label>
                  <input 
                    type="text" required
                    placeholder="Contoh: 10.1234/xyz atau https://..."
                    className={inputClass}
                    value={form.tautanBukti}
                    onChange={(e) => setForm({...form, tautanBukti: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* FULL WIDTH BAWAH */}
            <div className="border-t-2 border-dashed border-gray-200 pt-12 space-y-10">
              
              <div>
                <label className="block text-xl font-bold text-gray-800 mb-4">Abstrak / Ringkasan Dokumen <span className="text-red-500">*</span></label>
                <textarea 
                  required rows="8"
                  placeholder="Tuliskan intisari, rumusan masalah, dan hasil temuan..."
                  className={`${inputClass} text-base leading-relaxed resize-none shadow-inner p-6`}
                  value={form.abstrak}
                  onChange={(e) => setForm({...form, abstrak: e.target.value})}
                />
              </div>

              {/* FITUR BARU: PREVIEW SITASI (APA FORMAT) */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-3xl p-8 relative overflow-hidden group">
                <div className="flex items-start justify-between gap-4 relative z-10">
                  <div>
                    <h3 className="text-lg font-bold text-yellow-800 flex items-center gap-2 mb-2">
                      <Quote size={20} className="text-yellow-600"/> Pratinjau Sitasi (APA 7th Edition)
                    </h3>
                    <p className="text-sm text-yellow-700/80 mb-4 font-medium">Ini adalah tampilan bagaimana dokumen Anda akan dikutip oleh orang lain. Data ini dihasilkan otomatis secara langsung dari form di atas.</p>
                    
                    {/* Hasil Sitasi */}
                    <div className="bg-white px-6 py-4 rounded-xl shadow-sm border border-yellow-100 text-gray-800 font-serif leading-relaxed text-base" ref={citationRef}>
                      {generateCitation()}
                    </div>
                  </div>
                  
                  {/* Tombol Copy Sitasi */}
                  <button 
                    type="button" 
                    onClick={handleCopyCitation}
                    className="shrink-0 bg-white border border-yellow-200 text-yellow-700 hover:bg-yellow-100 hover:border-yellow-400 p-3 rounded-xl transition-all shadow-sm flex flex-col items-center gap-1 group-hover:scale-105"
                    title="Salin ke Clipboard"
                  >
                    <Copy size={20} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Salin</span>
                  </button>
                </div>
                {/* Hiasan background kotak sitasi */}
                <Quote size={120} className="absolute -bottom-6 -right-6 text-yellow-500 opacity-5 rotate-12 pointer-events-none" />
              </div>

              {/* Upload PDF */}
              <div>
                <label className="block text-xl font-bold text-gray-800 mb-4">Unggah File PDF <span className="text-red-500">*</span></label>
                <div className="border-2 border-dashed border-gray-300 rounded-3xl p-12 text-center hover:bg-green-50 hover:border-green-400 transition-colors cursor-pointer relative group bg-gray-50/50">
                  <input 
                    type="file" 
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    required
                  />
                  
                  {filePdf ? (
                    <div className="flex flex-col items-center text-green-700">
                      <CheckCircle size={56} className="mb-4" />
                      <p className="font-extrabold text-2xl">{filePdf.name}</p>
                      <p className="text-base text-green-600/80 mt-2 font-medium">Ukuran: {(filePdf.size / 1024 / 1024).toFixed(2)} MB</p>
                      <p className="text-sm bg-white border border-green-200 px-6 py-2.5 rounded-full text-orange-600 mt-5 font-bold shadow-sm group-hover:bg-orange-50 transition">Ubah File</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-gray-400">
                      <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-5 group-hover:bg-green-100 transition-colors shadow-sm border border-gray-100">
                        <FileText size={48} className="text-gray-400 group-hover:text-green-600 transition-colors" />
                      </div>
                      <p className="font-bold text-gray-800 text-xl">Klik atau seret file PDF Anda ke sini</p>
                      <p className="text-base mt-2 font-medium">Maksimal ukuran file: 10MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-12 mt-6">
              <button 
                type="submit" 
                disabled={isLoading}
                className={`px-12 py-5 rounded-2xl text-white font-extrabold text-lg flex items-center gap-3 shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 ${isLoading ? 'bg-gray-400' : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-orange-200'}`}
              >
                {isLoading ? 'Memproses Data...' : <><Upload size={24} /> Ajukan Dokumen ke Repositori</>}
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

// {/*tombol submit tengah*/}
//             <div className="flex justify-center pt-12 mt-6">
//               <button 
//                 type="submit" 
//                 disabled={isLoading}
//                 className={`px-12 py-5 rounded-2xl text-white font-extrabold text-lg flex items-center gap-3 shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 ${isLoading ? 'bg-gray-400' : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-orange-200'}`}
//               >
//                 {isLoading ? 'Memproses Data...' : <><Upload size={24} /> Ajukan Dokumen ke Repositori</>}
//               </button>
//             </div>