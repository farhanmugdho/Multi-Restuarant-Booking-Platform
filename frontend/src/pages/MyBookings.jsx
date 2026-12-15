import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/bookings/my').then((r) => setBookings(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/status`, { status: 'cancelled' });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (!bookings) return <p className="empty">Loading...</p>;

  return (
    <>
      <h1>My bookings</h1>
      {error && <p className="alert">{error}</p>}
      {bookings.length === 0 && <p className="empty">You have no bookings yet. Pick a restaurant to get started.</p>}
      <div className="stack">
        {bookings.map((b) => (
          <div key={b._id} className="card pad row">
            <div>
              <h3>{b.restaurant?.name || 'Restaurant removed'}</h3>
              <p className="muted">{b.date} at {b.timeSlot} - {b.guests} guests</p>
            </div>
            <div className="row-right">
              <span className={`badge ${b.status}`}>{b.status}</span>
              {['pending', 'confirmed'].includes(b.status) && (
                <button className="btn btn-ghost" onClick={() => cancel(b._id)}>Cancel</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
