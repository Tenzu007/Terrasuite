import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, BedDouble, CalendarDays, IndianRupee, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import api from '../api/client';

const KPICard = ({ title, value, subValue, icon: Icon, trend }) => (
  <div className="glass-card p-6 flex flex-col justify-between h-40">
    <div className="flex justify-between items-start">
      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
        <Icon className="w-6 h-6 text-terracotta" />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-sm font-medium ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
          {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          <span>{Math.abs(trend)}%</span>
        </div>
      )}
    </div>
    <div>
      <h3 className="text-3xl font-bold text-white mb-1">{value}</h3>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">{title}</span>
        {subValue && <span className="text-xs text-slate-500">({subValue})</span>}
      </div>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-navy-900 border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-slate-400 text-sm mb-1">{label}</p>
        <p className="text-white font-bold text-lg">
          {payload[0].name === 'Revenue' ? '₹' : ''}
          {Number(payload[0].value).toLocaleString()}
          {payload[0].name === 'Occupancy' ? '%' : ''}
        </p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [occupancySeries, setOccupancySeries] = useState([]);
  const [revenueSeries, setRevenueSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, occRes, revRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/occupancy-series?days=14'),
          api.get('/dashboard/revenue-series?days=14')
        ]);
        setStats(statsRes.data);
        setOccupancySeries(occRes.data.data.map(d => ({
          name: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          Occupancy: d.value
        })));
        setRevenueSeries(revRes.data.data.map(d => ({
          name: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          Revenue: d.value
        })));
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-terracotta border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-400 mt-1">Today's property performance at a glance.</p>
        </div>
        <div className="bg-navy-800 border border-white/5 rounded-lg px-4 py-2 text-sm font-medium text-slate-300">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Occupancy" 
          value={`${stats?.occupancy_rate || 0}%`} 
          subValue={`${stats?.occupied_rooms} / ${stats?.total_rooms} Rooms`}
          icon={BedDouble} 
          trend={+4.2} 
        />
        <KPICard 
          title="Revenue (Today)" 
          value={`₹${(stats?.revenue_today || 0).toLocaleString()}`} 
          icon={IndianRupee} 
          trend={+12.5} 
        />
        <KPICard 
          title="Arrivals" 
          value={stats?.arrivals_today || 0} 
          icon={Users} 
        />
        <KPICard 
          title="New Bookings" 
          value={stats?.reservations_today || 0} 
          icon={CalendarDays} 
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Occupancy Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">14-Day Occupancy Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={occupancySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="Occupancy" fill="#c97b5a" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">14-Day Revenue Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
