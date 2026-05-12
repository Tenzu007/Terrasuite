import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/client';

const Predictor = () => {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const { data } = await api.get('/dashboard/occupancy-forecast');
        
        // Format dates for the chart
        const formatted = data.forecast.map(item => ({
          ...item,
          name: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
          // Recharts stacked areas for confidence bands:
          // area1 = lower bound
          // area2 = spread between upper and lower
          base: item.low,
          spread: item.high - item.low,
        }));
        setForecast(formatted);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchForecast();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-navy-900 border border-white/10 p-4 rounded-lg shadow-xl">
          <p className="text-slate-400 text-sm mb-2">{label} ({data.date})</p>
          <div className="space-y-1">
            <p className="text-white">Predicted: <span className="font-bold text-terracotta">{data.predicted}%</span></p>
            <p className="text-slate-400 text-xs">Expected Range: {data.low}% - {data.high}%</p>
          </div>
          <div className={`mt-3 inline-flex items-center px-2 py-1 rounded text-xs font-semibold uppercase ${
            data.level === 'peak' ? 'bg-red-500/20 text-red-400' :
            data.level === 'high' ? 'bg-amber-500/20 text-amber-400' :
            'bg-green-500/20 text-green-400'
          }`}>
            {data.level} DEMAND
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            Demand Predictor <TrendingUp className="text-terracotta" />
          </h1>
          <p className="text-slate-400 mt-1">14-day forward-looking occupancy forecast using historical data.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="glass-card p-6 bg-gradient-to-br from-navy-800 to-navy-900 border-terracotta/20">
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Model Confidence</h3>
          <div className="text-3xl font-bold text-white mb-1">87%</div>
          <p className="text-xs text-green-400 flex items-center gap-1">Based on 90-day history</p>
        </div>
        <div className="glass-card p-6">
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Peak Day Ahead</h3>
          <div className="text-2xl font-bold text-white mb-1">
            {forecast.find(f => f.level === 'peak')?.name || 'None'}
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1">Requires full staffing</p>
        </div>
        <div className="glass-card p-6">
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Recommendation</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Lower rates on Mon/Tue to stimulate demand. Maintain premium pricing for upcoming weekend.
          </p>
        </div>
      </div>

      <div className="glass-card p-6 md:p-8">
        <h3 className="text-xl font-bold text-white mb-8">14-Day Forecast Chart</h3>
        
        {loading ? (
          <div className="h-[400px] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-terracotta border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c97b5a" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#c97b5a" stopOpacity={0}/>
                  </linearGradient>
                  <pattern id="diagonalHatch" width="4" height="4" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                  </pattern>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '3 3' }} />
                
                {/* Confidence Band (Lower bound invisible base, upper bound spread) */}
                <Area type="monotone" dataKey="base" stackId="1" stroke="none" fill="none" />
                <Area type="monotone" dataKey="spread" stackId="1" stroke="none" fill="url(#diagonalHatch)" />
                
                {/* Main Prediction Line */}
                <Area type="monotone" dataKey="predicted" stroke="#c97b5a" strokeWidth={3} fill="url(#colorPredicted)" activeDot={{ r: 6, fill: "#c97b5a", stroke: "#050913", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Predictor;
