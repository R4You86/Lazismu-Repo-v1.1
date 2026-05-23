// src/app/admin/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { FileText, Users, Briefcase } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AdminDashboard() {
  // State untuk data kartu (Total keseluruhan)
  const [totals, setTotals] = useState({
    totalDocs: 0,
    totalUsers: 0,
    totalEmployees: 0,
  });

  // State terpisah untuk masing-masing grafik
  const [docData, setDocData] = useState([]);
  const [userData, setUserData] = useState([]);
  
  // State filter terpisah
  const [docFilter, setDocFilter] = useState(7);
  const [userFilter, setUserFilter] = useState(7);

  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // 1. Ambil data total (Cukup sekali pas mount)
  useEffect(() => {
    async function fetchTotals() {
      const res = await fetch('/api/admin/stats?filter=1'); // ambil stats dasar
      const data = await res.json();
      setTotals({
        totalDocs: data.totalDocs,
        totalUsers: data.totalUsers,
        totalEmployees: data.totalEmployees
      });
    }
    fetchTotals();
  }, []);

  // 2. Fetch data khusus grafik Dokumen
  useEffect(() => {
    async function fetchDocStats() {
      setLoadingDocs(true);
      const res = await fetch(`/api/admin/stats?filter=${docFilter}`);
      const data = await res.json();
      setDocData(data.chartData);
      setLoadingDocs(false);
    }
    fetchDocStats();
  }, [docFilter]);

  // 3. Fetch data khusus grafik User
  useEffect(() => {
    async function fetchUserStats() {
      setLoadingUsers(true);
      const res = await fetch(`/api/admin/stats?filter=${userFilter}`);
      const data = await res.json();
      setUserData(data.chartData);
      setLoadingUsers(false);
    }
    fetchUserStats();
  }, [userFilter]);

  const cardData = [
    { title: 'Total Dokumen', value: totals.totalDocs, icon: <FileText size={30}/>, color: 'bg-blue-600', shadow: 'shadow-blue-200' },
    { title: 'Total User', value: totals.totalUsers, icon: <Users size={30}/>, color: 'bg-red-500', shadow: 'shadow-red-200' },
    { title: 'Total Karyawan', value: totals.totalEmployees, icon: <Briefcase size={30}/>, color: 'bg-green-600', shadow: 'shadow-green-200' },
  ];

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Dashboard Analitik</h2>
        <p className="text-gray-500 mt-1">Data real-time dari database Repositori Lazismu.</p>
      </div>

      {/* Grid Kartu Statistik Atas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cardData.map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-lg transition-all group">
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-1">{item.title}</p>
              <h3 className="text-4xl font-extrabold text-gray-800">{item.value}</h3>
            </div>
            <div className={`${item.color} text-white p-4 rounded-2xl shadow-lg ${item.shadow} group-hover:scale-110 transition-transform`}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* --- GRAFIK STACKED (ATAS BAWAH) --- */}
      <div className="flex flex-col gap-8">
        
        {/* KARTU GRAFIK DOKUMEN */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative">
          {loadingDocs && <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 rounded-3xl flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div></div>}
          
          <div className="mb-8">
            <h3 className="text-xl font-extrabold text-gray-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div> Pertumbuhan Dokumen
            </h3>
            <p className="text-sm text-gray-500 mt-1">Tren upload dokumen berdasarkan periode yang dipilih.</p>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={docData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="dokumen" name="Dokumen" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* FILTER DI BAWAH GRAFIK DOKUMEN */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Periode Data</span>
            <select 
              className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
              value={docFilter}
              onChange={(e) => setDocFilter(Number(e.target.value))}
            >
              <option value={7}>7 Hari Terakhir</option>
              <option value={14}>14 Hari Terakhir</option>
              <option value={30}>30 Hari Terakhir</option>
            </select>
          </div>
        </div>

        {/* KARTU GRAFIK USER */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative">
          {loadingUsers && <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 rounded-3xl flex items-center justify-center"><div className="w-8 h-8 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div></div>}

          <div className="mb-8">
            <h3 className="text-xl font-extrabold text-gray-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div> Pertumbuhan User
            </h3>
            <p className="text-sm text-gray-500 mt-1">Tren pendaftar baru berdasarkan periode yang dipilih.</p>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="user" name="User Baru" stroke="#ef4444" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* FILTER DI BAWAH GRAFIK USER */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Periode Data</span>
            <select 
              className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
              value={userFilter}
              onChange={(e) => setUserFilter(Number(e.target.value))}
            >
              <option value={7}>7 Hari Terakhir</option>
              <option value={14}>14 Hari Terakhir</option>
              <option value={30}>30 Hari Terakhir</option>
            </select>
          </div>
        </div>

      </div>
    </div>
  );
}