// src/utils/helpers.js

export const normalizeProdi = (input) => {
  if (!input) return { label: '', slug: '' };

  // 1. Bersihkan spasi berlebih dan ubah ke huruf kecil semua
  // Kalau user iseng ngetik pakai strip (teknik-informatika), kita ganti jadi spasi dulu
  const cleanInput = input.trim().toLowerCase().replace(/-/g, ' ');

  // 2. Bikin SLUG untuk patokan pencarian database (teknik-informatika)
  const slug = cleanInput
    .replace(/\s+/g, '-')           // Spasi jadi tanda hubung
    .replace(/[^\w\-]+/g, '')       // Buang karakter aneh/simbol
    .replace(/\-\-+/g, '-');        // Cegah ada strip ganda

  // 3. Bikin LABEL cantik untuk ditampilkan (Teknik Informatika)
  const label = cleanInput
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return { label, slug };
};