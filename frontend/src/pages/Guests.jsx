import React, { useState, useEffect } from 'react';
import { Users, Search, Mail, Phone, Clock, Plus, UserPlus } from 'lucide-react';
import api from '../api/client';
import AddGuestModal from '../components/AddGuestModal';

const Guests = () => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddGuestOpen, setIsAddGuestOpen] = useState(false);

  useEffect(() => {
    fetchGuests();
  }, []);

  const fetchGuests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/guests');
      setGuests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredGuests = guests.filter(g => 
    g.full_name.toLowerCase().includes(search.toLowerCase()) || 
    (g.email && g.email.toLowerCase().includes(search.toLowerCase())) ||
    (g.phone && g.phone.includes(search))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Guests</h1>
          <p className="text-slate-400 mt-1">Manage guest profiles and preferences.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button 
            onClick={() => setIsAddGuestOpen(true)}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <UserPlus size={18} />
            Add Guest
          </button>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search guests..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-navy-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-terracotta/50 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-navy-900/50 text-xs uppercase text-slate-400 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-semibold">Guest</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Nationality</th>
                <th className="px-6 py-4 font-semibold">VIP Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center">
                    <div className="inline-block w-6 h-6 border-2 border-terracotta border-t-transparent rounded-full animate-spin"></div>
                  </td>
                </tr>
              ) : filteredGuests.map(guest => (
                <tr key={guest.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-terracotta/20 border border-terracotta/30 flex items-center justify-center text-terracotta font-bold">
                        {guest.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </div>
                      <div className="font-medium text-white">{guest.full_name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Mail size={14} />
                      <span>{guest.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Phone size={14} />
                      <span>{guest.phone || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{guest.nationality || '-'}</td>
                  <td className="px-6 py-4">
                    {guest.vip && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-400/10 text-amber-400 border border-amber-400/20">
                        VIP
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-terracotta hover:text-terracotta-light text-sm font-medium transition-colors opacity-0 group-hover:opacity-100">
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AddGuestModal 
        isOpen={isAddGuestOpen}
        onClose={() => setIsAddGuestOpen(false)}
        onSuccess={fetchGuests}
      />
    </div>
  );
};

export default Guests;
