import React, { useState } from 'react';
import Modal from './Modal';
import api from '../api/client';
import { BedDouble, Hash, Layers, IndianRupee, Users, List, AlignLeft } from 'lucide-react';

const AddRoomModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    number: '',
    floor: 1,
    room_type: 'Standard',
    rate_per_night: 3500,
    capacity: 2,
    amenities: '',
    description: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.post('/rooms/', formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add room');
    } finally {
      setLoading(false);
    }
  };

  const roomTypes = ["Standard", "Deluxe", "Suite", "Executive Suite", "Presidential"];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Room">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-400/10 border border-red-400/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Hash size={14} /> Room Number
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 101"
              value={formData.number}
              onChange={(e) => setFormData({ ...formData, number: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Layers size={14} /> Floor
            </label>
            <input
              type="number"
              required
              min="0"
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <List size={14} /> Room Type
          </label>
          <select
            required
            value={formData.room_type}
            onChange={(e) => setFormData({ ...formData, room_type: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
          >
            {roomTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <IndianRupee size={14} /> Rate per Night
            </label>
            <input
              type="number"
              required
              min="0"
              value={formData.rate_per_night}
              onChange={(e) => setFormData({ ...formData, rate_per_night: parseFloat(e.target.value) })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Users size={14} /> Capacity
            </label>
            <input
              type="number"
              required
              min="1"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <List size={14} /> Amenities (JSON string)
          </label>
          <input
            type="text"
            placeholder='["WiFi", "AC", "TV"]'
            value={formData.amenities}
            onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <AlignLeft size={14} /> Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50 h-20 resize-none"
            placeholder="Room details..."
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
            {loading ? 'Adding...' : 'Add Room'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddRoomModal;
