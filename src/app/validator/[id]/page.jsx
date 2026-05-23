// src/app/validator/[id]/page.jsx
'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle, ExternalLink, FileText, ShieldAlert, Download, GraduationCap, Briefcase } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ReviewDetail({ params }) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const id = unwrappedParams.id; 

  const [doc, setDoc] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const fetchDocDetail = async () => {
      try {
        const res = await fetch(`/api/dokumen/${id}`);
        if (res.ok) {
          const data = await res.json();
          setDoc(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocDetail();
  }, [id]);

  const handleUpdateStatus = async (statusBaru) => {
    let rejectReasonText = null;

    if (statusBaru === 'REJECTED') {
      const { value: text, isConfirmed } = await Swal.fire({
        title: 'Alasan Penolakan',
        input: 'textarea',
        inputLabel: 'Berikan alasan agar pengaju dapat memperbaiki dokumennya.',
        inputPlaceholder: 'Tulis alasan di sini...',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#9ca3af',
        confirmButtonText: 'Tolak Dokumen',
        inputValidator: (value) => {
          if (!value) return 'Alasan penolakan wajib diisi!';
        }
      });

      if (!isConfirmed) return; 
      rejectReasonText = text;
    } else {
      const { isConfirmed } = await Swal.fire({
        title: 'Setujui Dokumen?',
        text: `Dokumen ini akan langsung dipublikasikan ke Repositori umum.`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#15803d',
        confirmButtonText: 'Ya, Setujui'
      });
      if (!isConfirmed) return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch(`/api/dokumen/${id}`, { 
        method: 'PATCH', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusBaru, rejectReason: rejectReasonText }) 
      });

      if (res.ok) {
        Swal.fire('Berhasil!', `Dokumen telah di-${statusBaru.toLowerCase()}.`, 'success');
        router.push('/validator'); 
      } else {
        Swal.fire('Gagal', 'Terjadi kesalahan saat menyimpan keputusan.', 'error');
      }
    } catch (error) {
      Swal.fire('Error', 'Gagal menghubungi server.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-bold">Memuat Detail...</div>;
  if (!doc) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">Dokumen tidak ditemukan.</div>;

  const renderConfidentialData = () => {
    let fields = [];

    switch (doc.category) {
      case 'Artikel Ilmiah':
        fields = [
          { label: 'Nama Afiliator', val: doc.namaAfiliator },
          { label: 'Afiliasi / Universitas', val: doc.afiliasi },
          { label: 'Akreditasi SINTA', val: doc.accreditation },
          { label: 'Email Korespondensi', val: doc.emailKorespondensi },
          { label: 'Latar Belakang', val: doc.latarBelakang },
          { label: 'Rumusan Masalah', val: doc.rumusanMasalah },
          { label: 'Landasan Teori', val: doc.teori },
          { label: 'Metode Penelitian', val: doc.metode },
          { label: 'Solusi / Rekomendasi', val: doc.solusi },
          { label: 'Rangkuman Hasil Utama', val: doc.rangkumanHasil }
        ];
        break;

      case 'Laporan Magang':
        fields = [
          { label: 'Informasi Internal', val: 'Laporan Magang tidak memiliki teks konfidensial tambahan. Silakan periksa dokumen Full Text (PDF) di bagian bawah untuk membaca keseluruhan isi laporan.' }
        ];
        break;

      case 'Laporan Penelitian':
      default: 
        fields = [
          { label: 'Latar Belakang', val: doc.latarBelakang },
          { label: 'Rumusan Masalah', val: doc.rumusanMasalah },
          { label: 'Landasan Teori', val: doc.teori },
          { label: 'Metode Penelitian', val: doc.metode },
          { label: 'Solusi / Rekomendasi', val: doc.solusi },
          { label: 'Rangkuman Hasil Utama', val: doc.rangkumanHasil }
        ];
        break;
    }

    return fields.map((item, idx) => item.val && (
      <div key={idx} className={`${['Latar Belakang', 'Rumusan Masalah', 'Landasan Teori', 'Metode Penelitian', 'Solusi / Rekomendasi', 'Rangkuman Hasil Utama', 'Job Desc Utama', 'Tantangan Lapangan', 'Solusi / Kontribusi', 'Rekomendasi untuk Instansi', 'Informasi Internal'].includes(item.label) ? 'col-span-1 md:col-span-2' : ''}`}>
        <p className="text-sm font-bold text-orange-900 mb-1">{item.label}</p>
        <div className="p-3 bg-white/60 rounded-lg text-sm text-gray-700 border border-orange-100 whitespace-pre-wrap">{item.val}</div>
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans">
      <div className="bg-white border-b border-gray-200 px-8 py-6 mb-8">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <button onClick={() => router.back()} className="bg-gray-100 p-2.5 rounded-full hover:bg-gray-200 transition text-gray-600">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Review Dokumen</h1>
            <p className="text-sm text-gray-500 font-medium">ID: {doc.codeId?.toUpperCase() || id}</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <div className="mb-6">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-md text-xs font-bold mb-3 inline-block">
                {doc.category || 'Dokumen'} {doc.subCategory ? ` - ${doc.subCategory}` : ''}
              </span>
              <h2 className="text-2xl font-bold text-gray-800 leading-snug">{doc.title}</h2>
            </div>
            
            <div className="bg-gray-50 border border-gray-200 p-5 rounded-xl mb-8">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <GraduationCap size={16} /> Data Penulis & Akademik
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6">
                <div>
                  <p className="text-xs text-gray-500 font-bold mb-1">Penyusun / Peneliti</p>
                  <p className="font-semibold text-gray-800 text-sm">{doc.authors?.join(', ') || '-'}</p>
                </div>
                {doc.identitasPenulis && (
                  <div>
                    <p className="text-xs text-gray-500 font-bold mb-1">NIM / NIK / NISN</p>
                    <p className="font-semibold text-gray-800 text-sm">{doc.identitasPenulis}</p>
                  </div>
                )}
                {(doc.jenjang || doc.programStudi) && (
                  <div>
                    <p className="text-xs text-gray-500 font-bold mb-1">Jenjang & Program Studi</p>
                    <p className="font-semibold text-gray-800 text-sm">
                      {doc.jenjang ? `${doc.jenjang} ` : ''}{doc.programStudi || '-'}
                    </p>
                  </div>
                )}
                
                <div>
                  <p className="text-xs text-gray-500 font-bold mb-1">Institusi / Penerbit</p>
                  <p className="font-semibold text-gray-800 text-sm">{doc.publisher || doc.campusName || doc.afiliasi || '-'}</p>
                </div>
                
                {doc.journalName && (
                  <div>
                    <p className="text-xs text-gray-500 font-bold mb-1">Nama Jurnal / Publikasi</p>
                    <p className="font-semibold text-gray-800 text-sm">{doc.journalName}</p>
                  </div>
                )}

                {doc.category === 'Laporan Magang' && (
                  <>
                    <div>
                      <p className="text-xs text-gray-500 font-bold mb-1">Tempat Magang</p>
                      <p className="font-semibold text-gray-800 text-sm">{doc.tempatPenelitian || '-'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs text-gray-500 font-bold mb-1">Rentang Waktu Magang</p>
                      <p className="font-semibold text-gray-800 text-sm">
                        {doc.fileData?.tanggalMulaiMagang && doc.fileData?.tanggalSelesaiMagang 
                          ? `${new Date(doc.fileData.tanggalMulaiMagang).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} s/d ${new Date(doc.fileData.tanggalSelesaiMagang).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                          : '-'}
                      </p>
                    </div>
                  </>
                )}
                
                <div>
                  <p className="text-xs text-gray-500 font-bold mb-1">Tanggal Publikasi/Pengesahan</p>
                  <p className="font-semibold text-gray-800 text-sm">
                    {doc.publishDate ? new Date(doc.publishDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : doc.approvalDate ? new Date(doc.approvalDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                  </p>
                </div>

                {(doc.dosenPembimbing || doc.pembimbingLapangan) && (
                  <div className="md:col-span-2">
                    <p className="text-xs text-gray-500 font-bold mb-1">Pembimbing / Supervisor</p>
                    <p className="font-semibold text-gray-800 text-sm">
                      {doc.dosenPembimbing ? `${doc.dosenPembimbing} (Utama)` : ''} 
                      {doc.dosenPembimbing && doc.pembimbingLapangan ? ' & ' : ''}
                      {doc.pembimbingLapangan ? `${doc.pembimbingLapangan} (Lapangan)` : ''}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {doc.keywords && doc.keywords.length > 0 && (
              <div className="mb-6">
                <p className="text-sm text-gray-500 font-bold mb-3 flex items-center gap-2">Kata Kunci (Keywords)</p>
                <div className="flex flex-wrap gap-2">
                  {doc.keywords.map((k, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm">
                      #{k}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-sm text-gray-500 font-bold mb-2 flex items-center gap-2"><FileText size={16}/> Abstrak Publik</p>
              <div className="p-4 bg-gray-50 rounded-xl text-gray-700 text-sm leading-relaxed border border-gray-100">
                {doc.abstract || doc.abstrak || 'Abstrak belum ditambahkan.'}
              </div>
            </div>
          </div>

          <div className="bg-orange-50/50 p-8 rounded-2xl border border-orange-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-orange-200 pb-4">
              <ShieldAlert size={24} className="text-orange-600" />
              <div>
                <h3 className="font-bold text-orange-900 text-lg">Data Konfidensial (Internal)</h3>
                <p className="text-xs text-orange-700 font-medium">Hanya dapat dilihat oleh Validator dan Admin.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderConfidentialData()}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-4 border-b pb-3">Lampiran Dokumen</h3>
            
            {doc.fileData && Object.keys(doc.fileData).length > 0 ? (
              <div className="space-y-2">
                {/* 1. RENDER FILE STATIS (Kalo ada PDF-nya) */}
                {['cover', 'bab1', 'bab2', 'dafpus', 'fullTextInternal'].map(key => {
                  const fileObj = doc.fileData[key];
                  if (!fileObj || Array.isArray(fileObj)) return null; 
                  
                  const fileName = typeof fileObj === 'string' ? fileObj : fileObj.name;
                  const fileLink = typeof fileObj === 'string' ? '#' : fileObj.link;
                  
                  return (
                    <a 
                      key={key} 
                      href={fileLink} 
                      target={fileLink !== '#' ? "_blank" : "_self"} 
                      rel="noopener noreferrer" 
                      className="w-full flex items-center justify-between bg-green-50/50 border border-green-100 text-green-800 px-3 py-2.5 rounded-lg hover:bg-green-100 transition text-xs font-bold shadow-sm"
                    >
                      <span className="truncate pr-2">{key === 'fullTextInternal' ? `FULL TEXT: ${fileName}` : fileName}</span>
                      <Download size={14} className="flex-shrink-0 text-green-600" />
                    </a>
                  );
                })}

                {/* 2. RENDER ARRAY PUBLIKASI CUSTOM MAGANG */}
                {doc.fileData.publikasi && Array.isArray(doc.fileData.publikasi) && doc.fileData.publikasi.map((pub, idx) => (
                  <a 
                    key={`pub-${idx}`} 
                    href={pub.link || '#'} 
                    target={pub.link ? "_blank" : "_self"} 
                    rel="noopener noreferrer" 
                    className="w-full flex items-center justify-between bg-green-50/50 border border-green-100 text-green-800 px-3 py-2.5 rounded-lg hover:bg-green-100 transition text-xs font-bold shadow-sm"
                  >
                    <span className="truncate pr-2">{pub.namaBagian}: {pub.fileName}</span>
                    <Download size={14} className="flex-shrink-0 text-green-600" />
                  </a>
                ))}
              </div>
            ) : (
               <p className="text-sm text-gray-500 text-center bg-gray-50 py-3 rounded-xl border border-gray-100 mb-4">
                 Tidak ada lampiran dokumen PDF.
               </p>
            )}

            {/* PERBAIKAN: Kotak Tautan Khusus Repo (Nggak upload PDF) */}
            {(doc.proofLink || doc.directLinkFullText) && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-3">
                {doc.proofLink && (
                  <a href={doc.proofLink} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-xl hover:bg-blue-100 transition font-bold text-sm">
                    <ExternalLink size={16} /> Buka Link Jurnal / DOI
                  </a>
                )}
                
                {/* Kotak Biru Keren Buat Buka Tautan Repo Kampus */}
                {doc.directLinkFullText && (
                  <div className="mt-2 p-5 bg-blue-50 border border-blue-100 rounded-2xl">
                    <h3 className="text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
                      <ExternalLink size={18} /> Tautan Dokumen (Repo)
                    </h3>
                    <p className="text-xs text-blue-700 mb-4 font-medium leading-relaxed">
                      Pengunggah menautkan dokumen langsung ke repositori kampus/jurnal eksternal.
                    </p>
                    <a 
                      href={doc.directLinkFullText} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition shadow-md shadow-blue-200"
                    >
                      Buka Tautan Sekarang
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-6">
            <h3 className="font-bold text-gray-800 mb-4 border-b pb-3">Keputusan Kurasi</h3>
            {doc.status !== 'PENDING' ? (
              <div>
                <div className={`text-center py-3 rounded-xl font-bold border mb-3 ${doc.status === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  Telah di-{doc.status}
                </div>
                {doc.status === 'REJECTED' && doc.rejectReason && (
                  <div className="bg-red-50 p-4 rounded-xl border border-red-100 mt-2">
                    <p className="text-xs font-bold text-red-800 mb-1">Alasan Penolakan:</p>
                    <p className="text-xs text-red-700 leading-relaxed">{doc.rejectReason}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button onClick={() => handleUpdateStatus('APPROVED')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3.5 rounded-xl hover:bg-green-700 transition font-bold shadow-md shadow-green-100">
                  <CheckCircle size={18} /> Setujui Dokumen
                </button>
                <button onClick={() => handleUpdateStatus('REJECTED')} disabled={isProcessing} className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-3.5 rounded-xl hover:bg-red-100 hover:text-red-700 transition font-bold">
                  <XCircle size={18} /> Tolak Dokumen
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}