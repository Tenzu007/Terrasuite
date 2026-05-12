import React, { useState } from 'react';
import Modal from './Modal';
import api from '../api/client';
import { User, Mail, Phone, CreditCard, Flag, Star } from 'lucide-react';

const AddGuestModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    id_number: '',
    nationality: '',
    vip: false,
    notes: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.post('/guests/', formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add guest');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Guest">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-400/10 border border-red-400/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <User size={14} /> Full Name
          </label>
          <input
            type="text"
            required
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Mail size={14} /> Email
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Phone size={14} /> Phone
            </label>
            <input
              type="text"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <CreditCard size={14} /> ID / Passport Number
            </label>
            <input
              type="text"
              required
              value={formData.id_number}
              onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Flag size={14} /> Nationality
            </label>
            <input
              type="text"
              required
              value={formData.nationality}
              onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
              className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
          <input
            type="checkbox"
            id="vip"
            checked={formData.vip}
            onChange={(e) => setFormData({ ...formData, vip: e.target.checked })}
            className="w-4 h-4 accent-terracotta"
          />
          <label htmlFor="vip" className="text-sm font-medium text-white flex items-center gap-2 cursor-pointer">
            <Star size={14} className={formData.vip ? "fill-amber-400 text-amber-400" : "text-slate-400"} />
            Mark as VIP Guest
          </label>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Notes / Preferences</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-terracotta/50 h-20 resize-none"
            placeholder="Dietary requirements, high floor, etc..."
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
            {loading ? 'Adding...' : 'Add Guest'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddGuestModal;
