import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/bookings/my').then((r) => setBookings(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    setError(''); setMsg('');
    try {
      await api.patch(`/bookings/${id}/status`, { status: 'cancelled' });
      setMsg('Booking removed.');
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const removeAll = async () => {
    const targets = (bookings || []).filter((b) => ['pending', 'confirmed'].includes(b.status));
    if (!targets.length) return;
    if (!confirm(`Remove all ${targets.length} booking(s)? This cannot be undone.`)) return;
    setBusy(true);
    setError('');
    setMsg('');
    try {
      const results = await Promise.allSettled(
        targets.map((b) => api.patch(`/bookings/${b._id}/status`, { status: 'cancelled' }))
      );
      const removed = results.filter((r) => r.status === 'fulfilled').length;
      const failed = results.length - removed;
      await load();
      setMsg(`Removed ${removed} booking(s)${failed ? `; ${failed} could not be removed` : ''}.`);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  if (!bookings) return <p className="empty">Loading...</p>;

  const active = bookings.filter((b) => ['pending', 'confirmed'].includes(b.status));

  return (
    <>
      <h1>My bookings</h1>
      {error && <p className="alert">{error}</p>}
      {msg && <p className="ok">{msg}</p>}
      {bookings.length === 0 && <p className="empty">You have no bookings yet. Pick a restaurant to get started.</p>}
      {active.length > 0 && (
        <p className="row">
          <span className="muted">{active.length} active booking(s)</span>
          <button className="btn btn-ghost" onClick={removeAll} disabled={busy}>
            {busy ? 'Removing...' : 'Remove all'}
          </button>
        </p>
      )}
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
                <button className="btn btn-ghost" onClick={() => cancel(b._id)} disabled={busy}>Cancel</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
