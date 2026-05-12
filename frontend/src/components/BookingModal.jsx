import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import api from '../api/client';
import { Calendar, User, Users, Info } from 'lucide-react';

const BookingModal = ({ isOpen, onClose, onSuccess, initialRoomId = null, rooms = [] }) => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingGuests, setFetchingGuests] = useState(false);
  const [formData, setFormData] = useState({
    guest_id: '',
    room_id: initialRoomId || '',
    check_in: '',
    check_out: '',
    adults: 1,
    children: 0,
    special_requests: ''
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchGuests();
      setFormData(prev => ({ ...prev, room_id: initialRoomId || '' }));
    }
  }, [isOpen, initialRoomId]);

  const fetchGuests = async () => {
    setFetchingGuests(true);
    try {
      const { data } = await api.get('/guests');
      setGuests(data);
    } catch (err) {
      console.error('Error fetching guests:', err);
    } finally {
      setFetchingGuests(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Prepare data for FastAPI (ISO string)
    const payload = {
      ...formData,
      guest_id: parseInt(formData.guest_id),
      room_id: parseInt(formData.room_id),
      check_in: new Date(formData.check_in).toISOString(),
      check_out: new Date(formData.check_out).toISOString(),
    };

    try {
      await api.post('/reservations/', payload);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create reservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Reservation">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-red-400/10 border border-red-400/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <User size={14} /> Guest
          </label>
          <select
            required
            value={formData.guest_id}
            onChange={(e) => setFormData({ ...formData, guest_id: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
          >
            <option value="">Select Guest</option>
            {guests.map(g => (
              <option key={g.id} value={g.id}>{g.full_name} ({g.email})</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <Users size={14} /> Room
          </label>
          <select
            required
            value={formData.room_id}
            onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
          >
            <option value="">Select Room</option>
            {rooms.map(r => (
              <option key={r.id} value={r.id}>Room {r.number} - {r.room_type} (₹{r.rate_per_night})</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Calendar size={14} /> Check In
            </label>
            <input
              type="date"
              required
              value={formData.check_in}
              onChange={(e) => setFormData({ ...formData, check_in: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Calendar size={14} /> Check Out
            </label>
            <input
              type="date"
              required
              value={formData.check_out}
              onChange={(e) => setFormData({ ...formData, check_out: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Adults</label>
            <input
              type="number"
              min="1"
              required
              value={formData.adults}
              onChange={(e) => setFormData({ ...formData, adults: parseInt(e.target.value) })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Children</label>
            <input
              type="number"
              min="0"
              required
              value={formData.children}
              onChange={(e) => setFormData({ ...formData, children: parseInt(e.target.value) })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <Info size={14} /> Special Requests
          </label>
          <textarea
            value={formData.special_requests}
            onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50 h-24 resize-none"
            placeholder="Any specific needs..."
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-white font-medium hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-lg bg-terracotta text-white font-bold hover:bg-terracotta-dark transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default BookingModal;
