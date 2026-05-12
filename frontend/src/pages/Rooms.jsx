import React, { useState, useEffect } from 'react';
import { BedDouble, CheckCircle2, AlertCircle, Wrench, Search, Filter, Plus, CalendarPlus, Settings2 } from 'lucide-react';
import api from '../api/client';
import AddRoomModal from '../components/AddRoomModal';
import BookingModal from '../components/BookingModal';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  
  // Modal states
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/rooms');
      setRooms(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateRoomStatus = async (roomId, newStatus) => {
    try {
      await api.patch(`/rooms/${roomId}`, { status: newStatus });
      fetchRooms();
    } catch (err) {
      console.error('Failed to update room status:', err);
      alert('Failed to update room status');
    }
  };

  const handleBookClick = (roomId) => {
    setSelectedRoomId(roomId);
    setIsBookingOpen(true);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'occupied': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'maintenance': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'reserved': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'available': return <CheckCircle2 size={16} className="mr-1.5" />;
      case 'occupied': return <AlertCircle size={16} className="mr-1.5" />;
      case 'maintenance': return <Wrench size={16} className="mr-1.5" />;
      case 'reserved': return <BedDouble size={16} className="mr-1.5" />;
      default: return null;
    }
  };

  const filteredRooms = rooms.filter(room => {
    if (filter !== 'all' && room.status !== filter) return false;
    if (search && !room.number.includes(search) && !room.room_type.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Rooms</h1>
          <p className="text-slate-400 mt-1">Manage room status and availability.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button 
            onClick={() => setIsAddRoomOpen(true)}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Room
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search room..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 bg-navy-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-terracotta/50 text-sm w-full sm:w-64"
            />
          </div>
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-navy-900 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-terracotta/50"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="reserved">Reserved</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-terracotta border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 glass-card border-dashed">
          <BedDouble size={48} className="text-slate-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Rooms Found</h3>
          <p className="text-slate-400 mb-6 text-center max-w-xs">
            {search || filter !== 'all' 
              ? "No rooms match your search criteria. Try clearing your filters."
              : "Your property doesn't have any rooms yet. Add one manually or seed sample data."}
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => setIsAddRoomOpen(true)}
              className="px-6 py-2 bg-terracotta text-white font-bold rounded-lg hover:bg-terracotta-dark transition-colors"
            >
              Add First Room
            </button>
            {(!search && filter === 'all') && (
              <button 
                onClick={async () => {
                  try {
                    await api.post('/seed');
                    fetchRooms();
                  } catch (err) {
                    alert('Failed to seed database');
                  }
                }}
                className="px-6 py-2 bg-white/5 border border-white/10 text-white font-bold rounded-lg hover:bg-white/10 transition-colors"
              >
                Seed Sample Data
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRooms.map(room => (
            <div key={room.id} className="glass-card p-5 group hover:border-white/20 transition-all flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-bold text-white">{room.number}</h3>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(room.status)} capitalize`}>
                    {getStatusIcon(room.status)}
                    {room.status}
                  </span>
                </div>
              </div>
              <p className="text-slate-300 font-medium mb-1">{room.room_type}</p>
              
              <div className="flex items-center justify-between text-sm text-slate-400 mt-4 pt-4 border-t border-white/5">
                <span>Floor {room.floor}</span>
                <span className="font-semibold text-white">₹{room.rate_per_night.toLocaleString()}</span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {room.status === 'available' ? (
                  <button 
                    onClick={() => handleBookClick(room.id)}
                    className="col-span-2 flex items-center justify-center gap-2 py-2 rounded-lg bg-terracotta text-white text-sm font-bold hover:bg-terracotta-dark transition-colors"
                  >
                    <CalendarPlus size={16} />
                    Book Room
                  </button>
                ) : null}
                
                <div className="col-span-2 flex gap-2">
                  {room.status !== 'maintenance' ? (
                    <button 
                      onClick={() => updateRoomStatus(room.id, 'maintenance')}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-xs hover:bg-amber-500/10 hover:text-amber-400 hover:border-amber-500/20 transition-all"
                    >
                      <Wrench size={14} />
                      Maintenance
                    </button>
                  ) : (
                    <button 
                      onClick={() => updateRoomStatus(room.id, 'available')}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs hover:bg-green-500/20 transition-all"
                    >
                      <CheckCircle2 size={14} />
                      Set Available
                    </button>
                  )}
                  <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors">
                    <Settings2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddRoomModal 
        isOpen={isAddRoomOpen} 
        onClose={() => setIsAddRoomOpen(false)} 
        onSuccess={fetchRooms} 
      />
      
      <BookingModal 
        isOpen={isBookingOpen} 
        onClose={() => {
          setIsBookingOpen(false);
          setSelectedRoomId(null);
        }} 
        onSuccess={fetchRooms}
        initialRoomId={selectedRoomId}
        rooms={rooms}
      />
    </div>
  );
};

export default Rooms;
