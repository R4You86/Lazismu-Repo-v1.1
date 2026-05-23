// src/components/Footer.jsx
import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-green-900 text-white pt-8 pb-4 px-8 mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start border-b border-green-700 pb-5 mb-4 gap-6">
        
        {/* Info Kiri */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="font-bold text-xl tracking-wide">Lazismu Banyumas</span>
          </div>
          <div className="space-y-1 text-green-100 text-sm">
            <p>📍 Jl. Dokter Angka No. 01, Karangjengkol, Sokanegara, Kec. Purwokerto Timur, Kabupaten Banyumas, Jawa Tengah</p>
            <p>📞 081225299920 | ✉️ lazismu.bms@gmail.com | 📸 @lazismubanyumas</p>
          </div>
        </div>

        {/* Link Internal & Eksternal Kanan */}
        <div className="flex flex-col gap-2">
          <h4 className="font-bold text-base text-orange-400">Tautan Cepat</h4>
          <div className="flex flex-wrap gap-x-4 gap-y-2 max-w-[300px]">
            {/* --- LINK EKSTERNAL (Pakai tag <a> HTML biasa) --- */}
            <a 
              href="https://lazismubanyumas.org/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sm text-green-100 hover:text-white hover:underline transition"
            >
              Website Utama
            </a>
            <a 
              href="https://sobatberbagi.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sm text-green-100 hover:text-white hover:underline transition"
            >
              Portal Donasi
            </a>
          </div>
        </div>
      </div>

      {/* Hak Cipta */}
      <div className="text-center text-sm text-white mt-4">
        © {new Date().getFullYear()} Lazismu Banyumas. Hak Cipta Dilindungi. <br/>
        <span className="text-xs text-white">Dikembangkan untuk kemaslahatan umat.</span>
      </div>
    </footer>
  );
}