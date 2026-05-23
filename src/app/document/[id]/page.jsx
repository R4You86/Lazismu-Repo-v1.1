// src/app/document/[id]/page.jsx
'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ArrowLeft, User, Calendar, Bookmark, Download, ExternalLink, ShieldCheck, FileText, CheckCircle, BookOpen } from 'lucide-react';

export default function DocumentDetail({ params }) {
  const router = useRouter(); 
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;

  const [doc, setDoc] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('abstrak'); 

  useEffect(() => {
    const fetchDocDetail = async () => {
      try {
        const res = await fetch(`/api/dokumen/${id}`);
        if (res.ok) {
          const data = await res.json();
          setDoc(data);
        }
      } catch (error) {
        console.error("Gagal load dokumen:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocDetail();
  }, [id]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-bold text-gray-500">Memuat Dokumen...</div>;
  if (!doc) return <div className="min-h-screen flex items-center justify-center font-bold text-red-500">Dokumen tidak ditemukan.</div>;

  const tanggalTerbit = doc.publishDate 
    ? new Date(doc.publishDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : doc.approvalDate 
      ? new Date(doc.approvalDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      : 'Belum ditentukan';

  // FUNGSI RENDER METADATA KONDISIONAL
  const renderMetadata = () => {
    let metaList = [];

    if (doc.category?.includes('Artikel')) {
      metaList.push({ label: 'Penerbit / Institusi', value: doc.publisher });
      metaList.push({ label: 'Nama Jurnal / Publikasi', value: doc.journalName });
      metaList.push({ label: 'Akreditasi SINTA', value: doc.accreditation || 'Non-Sinta' }); 
    } 
    else if (doc.category === 'Laporan Magang') {
      metaList.push({ label: 'Tempat Magang', value: doc.tempatPenelitian });
      metaList.push({ label: 'Pembimbing Lapangan', value: doc.pembimbingLapangan || doc.dosenPembimbing });
      if (doc.fileData?.tanggalMulaiMagang && doc.fileData?.tanggalSelesaiMagang) {
          metaList.push({ label: 'Rentang Magang', value: `${new Date(doc.fileData.tanggalMulaiMagang).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} - ${new Date(doc.fileData.tanggalSelesaiMagang).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` });
      }
    } 
    else {
      metaList.push({ label: 'Universitas / Kampus', value: doc.campusName || doc.publisher });
      metaList.push({ label: 'Dosen Pembimbing', value: doc.dosenPembimbing });
    }
    

    metaList.push({ label: 'Post Date (Sistem)', value: doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-' });

    return metaList.filter(m => m.value && m.value.trim() !== '').map((item, idx) => (
      <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
        <span className="text-xs font-bold text-gray-600 uppercase tracking-wider min-w-[180px]">{item.label}</span>
        <span className="bg-gray-100 text-gray-700 border border-gray-200 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm inline-block w-fit">
          {item.value}
        </span>
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-[72px] w-full pb-20">
        
        {/* HEADER DOKUMEN */}
        <div className="bg-gradient-to-b from-white to-gray-50 border-b border-gray-200 py-8 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            
            <button 
              onClick={() => router.back()} 
              className="inline-flex items-center gap-2 text-green-600 font-bold hover:text-green-800 mb-5 transition-colors text-sm bg-green-50/50 px-3 py-1.5 rounded-full"
            >
              <ArrowLeft size={16} /> Kembali
            </button>
            
            {/* PERBAIKAN: Penempatan Program Studi Sebelum Tervalidasi */}
            <div className="flex items-center gap-2 flex-wrap mb-4">
              <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border border-orange-200">
                {doc.category}
              </span>
              
              {doc.subCategory && (
                <span className="bg-green-50 text-green-700 px-3 py-1 rounded-lg text-xs font-bold border border-green-200">
                  {doc.subCategory}
                </span>
              )}

              {/* BADGE BARU UNTUK PRODI */}
              {doc.programStudi && (
                <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg text-xs font-bold border border-purple-200">
                  {doc.programStudi}
                </span>
              )}

              <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-xs font-bold border border-blue-200 flex items-center gap-1">
                <ShieldCheck size={14} /> Tervalidasi
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-snug mb-5">
              {doc.title}
            </h1>

            <div className="flex flex-wrap items-center gap-5 text-gray-500 font-medium text-sm">
              <div className="flex items-center gap-1.5">
                <User size={16} className="text-gray-400" /> 
                {doc.authors?.join(', ') || 'Penulis Anonim'}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={16} className="text-gray-400" /> 
                Terbit: {tanggalTerbit}
              </div>
            </div>
          </div>
        </div>

        {/* AREA KONTEN */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 bg-gray-50 rounded-3xl mt-8 shadow-sm">
          
          <div className="flex gap-6 border-b border-gray-200 mb-8 overflow-x-auto hide-scrollbar">
            <button 
              onClick={() => setActiveTab('abstrak')}
              className={`pb-4 text-sm font-bold border-b-4 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'abstrak' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
            >
              <BookOpen size={18} /> Abstrak & Detail
            </button>
            <button 
              onClick={() => setActiveTab('dokumen')}
              className={`pb-4 text-sm font-bold border-b-4 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'dokumen' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
            >
              <FileText size={18} /> Akses Dokumen
            </button>
          </div>

          {activeTab === 'abstrak' && (
            <div className="space-y-8 animate-fade-in">
              <section className="border-l-4 border-green-600 pl-5 py-1">
                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                  Abstrak
                </h3>
                <p className="text-gray-600 leading-relaxed text-justify text-sm md:text-base font-medium">
                  {doc.abstract || 'Abstrak belum tersedia untuk dokumen ini.'}
                </p>
              </section>

              <section className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                <h3 className="text-sm font-bold text-gray-800 mb-2">Informasi Detail Publikasi</h3>
                {renderMetadata()}
              </section>

              {doc.keywords && doc.keywords.length > 0 && (
                <section className="pt-2">
                  <h3 className="text-xs font-bold text-gray-400 mb-3 tracking-wider uppercase">Kata Kunci (Keywords)</h3>
                  <div className="flex flex-wrap gap-2">
                    {doc.keywords.map((key, i) => (
                      <span key={i} className="bg-green-50 text-green-700 border border-green-100 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm">
                        #{key}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'dokumen' && (
            <div className="animate-fade-in space-y-6">
              <div className="bg-white p-8 rounded-3xl border-t-4 border-t-orange-500 border-x border-b border-gray-200/80 shadow-sm">
                <h3 className="text-xl font-extrabold text-gray-900 mb-2">File Publik & Tautan Eksternal</h3>
                <p className="text-sm text-red-700 mb-6 pb-6 border-b border-gray-100">
                  Beberapa dokumen mungkin dibatasi aksesnya untuk melindungi hak cipta penulis atau instansi!
                </p>

                {(doc.category === 'Laporan Penelitian' || doc.category === 'Laporan Magang') && doc.fileData && (
                  <div className="space-y-3 mb-6">
                    <p className="text-xs font-bold text-gray-600 mb-3 uppercase tracking-wider">Lampiran PDF Terpisah:</p>
                    
                    {['cover', 'bab1', 'bab2', 'dafpus'].map(key => {
                      const fileObj = doc.fileData[key];
                      if (!fileObj || Array.isArray(fileObj)) return null; 
                      
                      const fileName = typeof fileObj === 'string' ? fileObj : fileObj.name;
                      const fileLink = typeof fileObj === 'string' ? '#' : fileObj.link;
                      
                      return (
                        <a key={key} href={fileLink} target={fileLink !== '#' ? "_blank" : "_self"} rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200/70 hover:border-green-400 hover:bg-green-50/20 transition group">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <FileText className="text-green-600 flex-shrink-0" size={22} />
                            <span className="text-sm font-bold text-gray-700 truncate pr-2">{fileName}</span>
                          </div>
                          <div className="text-gray-400 group-hover:text-green-600 bg-white p-2 rounded-lg shadow-sm border border-gray-200 transition shrink-0">
                            <Download size={16} />
                          </div>
                        </a>
                      );
                    })}

                    {doc.fileData.publikasi && Array.isArray(doc.fileData.publikasi) && doc.fileData.publikasi.map((pub, idx) => (
                      <a key={`pub-${idx}`} href={pub.link || '#'} target={pub.link ? "_blank" : "_self"} rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200/70 hover:border-green-400 hover:bg-green-50/20 transition group">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <FileText className="text-green-600 flex-shrink-0" size={22} />
                          <span className="text-sm font-bold text-gray-700 truncate pr-2">{pub.namaBagian}: {pub.fileName}</span>
                        </div>
                        <div className="text-gray-400 group-hover:text-green-600 bg-white p-2 rounded-lg shadow-sm border border-gray-200 transition shrink-0">
                          <Download size={16} />
                        </div>
                      </a>
                    ))}
                    
                  </div>
                )}
                
                <div className="flex flex-col gap-3">
                  {doc.proofLink && (
                    <a href={doc.proofLink} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 font-bold py-4 rounded-xl hover:bg-blue-100 transition shadow-sm text-sm">
                      <ExternalLink size={18} /> Buka Link Jurnal / DOI
                    </a>
                  )}

                  {doc.directLinkFullText && (
                    <a href={doc.directLinkFullText} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 font-bold py-4 rounded-xl hover:bg-orange-100 transition shadow-sm text-sm">
                      <ExternalLink size={18} /> Buka Link Fulltext / Repo
                    </a>
                  )}
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
                    <CheckCircle size={14} className="text-green-500" /> Dipublikasikan secara sah pada sistem repositori Lazismu.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}