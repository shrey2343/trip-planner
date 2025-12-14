import { useEffect, useState } from 'react';
import { paymentAPI, tripAPI } from '../services/api.js';

export default function Bookings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // show all by default

  useEffect(() => {
    const fetchHistory = async () => {
    try {
      setLoading(true);
        setError('');
        const [payRes, tripsRes] = await Promise.all([
          paymentAPI.getPaymentHistory(),
          tripAPI.getTrips()
        ]);

        const payments = payRes?.data?.success ? (payRes.data.data?.payments || []) : [];
        const trips = tripsRes?.data?.success ? (tripsRes.data.data || []) : [];

        const tripAsBookings = trips.map(t => ({
          _id: `trip_${t._id}`,
          destination: { name: t.destination },
          status: 'planned',
          amount: (Number(t.budget) || 0) * 100,
          currency: 'INR',
          createdAt: t.createdAt || new Date().toISOString(),
          booking: { id: t._id, status: 'pending' }
        }));

        setItems([...payments, ...tripAsBookings]);
      } catch (e) {
        setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };
    fetchHistory();
  }, []);

  const filtered = items.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'confirmed') return (p.status === 'captured') || (p.booking?.status === 'confirmed');
    if (filter === 'pending') return (p.status === 'created' || p.status === 'attempted' || p.status === 'planned') || (p.booking?.status === 'pending');
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-slate-300">Loading bookings…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>
          </div>
          <p className="text-slate-300">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">My Bookings</h1>
          <p className="text-slate-400">
            {filter === 'confirmed'
              ? `Showing ${filtered.length} confirmed ${filtered.length === 1 ? 'trip' : 'trips'}`
              : filter === 'pending'
                ? `Showing ${filtered.length} pending ${filtered.length === 1 ? 'trip' : 'trips'}`
                : `Showing ${filtered.length} total ${filtered.length === 1 ? 'trip' : 'trips'}`}
          </p>
        </div>

        <div className="mb-6 flex gap-2">
          {['all','confirmed','pending'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter===f ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              {f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No bookings found</h3>
            <p className="text-slate-300">Book a destination to see it here</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {filtered.map(p => (
              <div key={p._id} className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-5 border border-slate-600">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-white text-lg font-semibold">{p.destination?.name || 'Destination'}</h3>
                    <p className="text-slate-400 text-sm">Order: {p.order_id}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${p.status==='captured' ? 'bg-green-500/20 text-green-300' : p.status==='failed' ? 'bg-red-500/20 text-red-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                    {p.status==='captured' ? 'confirmed' : (p.status || 'pending')}
                      </span>
                    </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
                  <div>
                    <span className="text-slate-400">Amount:</span> ₹{((p.amount||0)/100).toLocaleString()}
                      </div>
                  <div>
                    <span className="text-slate-400">Currency:</span> {String(p.currency || 'INR').toUpperCase()}
                        </div>
                  <div>
                    <span className="text-slate-400">Booking:</span> {p.booking?.id || '—'}
                      </div>
                  <div>
                    <span className="text-slate-400">Booked on:</span> {new Date(p.createdAt).toLocaleDateString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


