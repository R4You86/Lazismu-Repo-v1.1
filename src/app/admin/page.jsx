// src/app/admin/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { FileText, Users, Briefcase, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalDocs: 0,
    totalUsers: 0,
    totalEmployees: 0,
    chartData: [] 
  });
  
  const [loading, setLoading] = useState(true);
  
  // State untuk filter hari (default 7 hari terakhir)
  const [filterDays, setFilterDays] = useState(7);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true); // Munculin loading tiap kali ganti filter
      try {
        // Panggil API sekalian bawa data filter harinya
        const res = await fetch(`/api/admin/stats?filter=${filterDays}`);
        const data = await res.json();
        
        setStats({
          totalDocs: data.totalDocs,
          totalUsers: data.totalUsers,
          totalEmployees: data.totalEmployees,
          chartData: data.chartData // Data real dari database per hari
        });

      } catch (error) {
        console.error("Gagal load dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [filterDays]); // Akan dijalankan ulang tiap kali 'filterDays' berubah

  // Tampilan Loading Spinner
  if (loading && stats.chartData.length === 0) return (
    <div className="flex justify-center items-center h-[70vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-green-200 border-t-green-700 rounded-full animate-spin"></div>
        <p className="font-bold text-green-800 text-lg">Memuat Analitik Real-time...</p>
      </div>
    </div>
  );

  const cardData = [
    { title: 'Total Dokumen', value: stats.totalDocs, icon: <FileText size={30}/>, color: 'bg-blue-600', shadow: 'shadow-blue-200' },
    { title: 'Total User', value: stats.totalUsers, icon: <Users size={30}/>, color: 'bg-red-500', shadow: 'shadow-red-200' },
    { title: 'Total Karyawan', value: stats.totalEmployees, icon: <Briefcase size={30}/>, color: 'bg-green-600', shadow: 'shadow-green-200' },
  ];

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Dashboard Analitik</h2>
        <p className="text-gray-500 mt-1">Pantau perkembangan repositori dan pengguna secara real-time.</p>
      </div>

      {/* Grid Kartu Statistik (3 Kotak Atas) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cardData.map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-lg transition-shadow duration-300 group">
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-1">{item.title}</p>
              <h3 className="text-4xl font-extrabold text-gray-800">{item.value}</h3>
            </div>
            <div className={`${item.color} text-white p-4 rounded-2xl shadow-lg ${item.shadow} group-hover:scale-110 transition-transform duration-300`}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* --- KONTROL FILTER --- */}
      <div className="flex items-center justify-between bg-white px-6 py-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
            <Calendar size={20} />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Filter Data Grafik</h3>
        </div>
        <select 
          className="bg-gray-50 border border-gray-200 text-gray-700 font-bold px-4 py-2 rounded-xl focus:ring-2 focus:ring-green-500 outline-none cursor-pointer"
          value={filterDays}
          onChange={(e) => setFilterDays(Number(e.target.value))}
        >
          <option value={7}>7 Hari Terakhir</option>
          <option value={14}>14 Hari Terakhir</option>
          <option value={30}>30 Hari Terakhir</option>
        </select>
      </div>

      {/* --- BAGIAN GRAFIK (ATAS BAWAH / STACKED) --- */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* GRAFIK 1: Pertumbuhan Dokumen (Biru) */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative">
          {/* Overlay loading semi-transparan kalau lagi proses ganti filter */}
          {loading && <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 rounded-3xl flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div></div>}
          
          <div className="mb-8">
            <h3 className="text-xl font-extrabold text-gray-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div> Pertumbuhan Dokumen
            </h3>
            <p className="text-sm text-gray-500 mt-1">Akumulasi dokumen yang diunggah per hari.</p>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }}/>
                <Line 
                  type="monotone" 
                  dataKey="dokumen" 
                  name="Dokumen Diunggah" 
                  stroke="#3b82f6" 
                  strokeWidth={4}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#3b82f6' }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRAFIK 2: Pertumbuhan User (Merah) */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative">
          {/* Overlay loading semi-transparan kalau lagi proses ganti filter */}
          {loading && <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 rounded-3xl flex items-center justify-center"><div className="w-8 h-8 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div></div>}

          <div className="mb-8">
            <h3 className="text-xl font-extrabold text-gray-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div> Pertumbuhan User
            </h3>
            <p className="text-sm text-gray-500 mt-1">Akumulasi pengguna yang mendaftar per hari.</p>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }}/>
                <Line 
                  type="monotone" 
                  dataKey="user" 
                  name="Pendaftar Baru" 
                  stroke="#ef4444" 
                  strokeWidth={4}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#ef4444' }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}