import React, { useState, useEffect } from 'react';
import { CalendarDays, Filter, Trash2, CheckCircle, LogOut, FileText } from 'lucide-react';
import api from '../api/client';
import { format } from 'date-fns';
import BookingModal from '../components/BookingModal';
import { useNavigate } from 'react-router-dom';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resData, roomsData] = await Promise.all([
        api.get('/reservations'),
        api.get('/rooms')
      ]);
      setReservations(resData.data);
      setRooms(roomsData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await api.delete(`/reservations/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to cancel reservation');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/reservations/${id}`, { status });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const generateInvoice = async (reservationId) => {
    try {
      await api.post('/invoices/', { reservation_id: reservationId });
      navigate('/invoices');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || 'Failed to generate invoice');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      confirmed: 'bg-blue-400/10 text-blue-400 border-blue-400/20',
      checked_in: 'bg-green-400/10 text-green-400 border-green-400/20',
      checked_out: 'bg-slate-400/10 text-slate-400 border-slate-400/20',
      cancelled: 'bg-red-400/10 text-red-400 border-red-400/20',
      no_show: 'bg-red-900/40 text-red-300 border-red-500/20',
    };
    return (
      <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${styles[status]} capitalize`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Reservations</h1>
          <p className="text-slate-400 mt-1">Manage bookings, check-ins, and check-outs.</p>
        </div>
        <button 
          onClick={() => setIsBookingOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <CalendarDays size={18} />
          New Booking
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-navy-900/50 text-xs uppercase text-slate-400 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-semibold">Guest</th>
                <th className="px-6 py-4 font-semibold">Room</th>
                <th className="px-6 py-4 font-semibold">Check In</th>
                <th className="px-6 py-4 font-semibold">Check Out</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center">
                    <div className="inline-block w-6 h-6 border-2 border-terracotta border-t-transparent rounded-full animate-spin"></div>
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500 italic">
                    No reservations found. Start by creating a new booking.
                  </td>
                </tr>
              ) : reservations.map(res => (
                <tr key={res.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{res.guest?.full_name}</div>
                    <div className="text-xs text-slate-500">{res.guest?.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-white">#{res.room?.number}</span>
                    <span className="text-slate-400 block text-xs">{res.room?.room_type}</span>
                  </td>
                  <td className="px-6 py-4">{format(new Date(res.check_in), 'MMM dd, yyyy')}</td>
                  <td className="px-6 py-4">{format(new Date(res.check_out), 'MMM dd, yyyy')}</td>
                  <td className="px-6 py-4">{getStatusBadge(res.status)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {res.status === 'confirmed' && (
                        <button 
                          onClick={() => updateStatus(res.id, 'checked_in')}
                          title="Check In"
                          className="p-1.5 rounded bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20"
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}
                      {res.status === 'checked_in' && (
                        <button 
                          onClick={() => updateStatus(res.id, 'checked_out')}
                          title="Check Out"
                          className="p-1.5 rounded bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20"
                        >
                          <LogOut size={16} />
                        </button>
                      )}
                      {res.status === 'checked_out' && (
                        <button 
                          onClick={() => generateInvoice(res.id)}
                          title="Generate Invoice"
                          className="p-1.5 rounded bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20"
                        >
                          <FileText size={16} />
                        </button>
                      )}
                      {['confirmed', 'no_show'].includes(res.status) && (
                        <button 
                          onClick={() => handleCancel(res.id)}
                          title="Cancel"
                          className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <BookingModal 
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onSuccess={fetchData}
        rooms={rooms.filter(r => r.status === 'available')}
      />
    </div>
  );
};

export default Reservations;
