import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

const empty = {
  name: '', cuisine: '', city: '', address: '', phone: '', image: '', description: '',
  lat: '', lng: '',
  totalTables: 10, seatsPerTable: 4, timeSlots: '12:00, 13:00, 14:00, 19:00, 20:00, 21:00',
  menu: 'Chicken Biryani | 350\nBeef Tehari | 300',
};

const parseMenu = (text) =>
  text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [name, price] = l.split('|').map((s) => s.trim());
    return { name, price: Number(price) || 0 };
  });

export default function OwnerDashboard() {
  const [tab, setTab] = useState('bookings');
  const [restaurants, setRestaurants] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/restaurants/mine').then((r) => setRestaurants(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/bookings/owner').then((r) => setBookings(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    try {
      await api.post('/restaurants', {
        ...form,
        totalTables: Number(form.totalTables),
        seatsPerTable: Number(form.seatsPerTable),
        timeSlots: form.timeSlots.split(',').map((s) => s.trim()).filter(Boolean),
        menu: parseMenu(form.menu),
      });
      setForm(empty);
      setMsg('Restaurant submitted. It will appear publicly once an admin approves it.');
      load();
      setTab('restaurants');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this restaurant and all its bookings?')) return;
    await api.delete(`/restaurants/${id}`);
    load();
  };

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <>
      <h1>Owner dashboard</h1>
      <div className="tabs">
        {['bookings', 'restaurants', 'add'].map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t === 'add' ? 'Add restaurant' : t === 'bookings' ? 'Bookings' : 'My restaurants'}
          </button>
        ))}
      </div>
      {error && <p className="alert">{error}</p>}
      {msg && <p className="ok">{msg}</p>}

      {tab === 'bookings' && (
        <div className="stack">
          {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
          {bookings.map((b) => (
            <div key={b._id} className="card pad row">
              <div>
                <h3>{b.restaurant?.name}</h3>
                <p className="muted">{b.user?.name} ({b.user?.email})</p>
                <p>{b.date} at {b.timeSlot} - {b.guests} guests{b.note && ` - "${b.note}"`}</p>
              </div>
              <div className="row-right">
                <span className={`badge ${b.status}`}>{b.status}</span>
                {b.status === 'pending' && (
                  <>
                    <button className="btn" onClick={() => setStatus(b._id, 'confirmed')}>Confirm</button>
                    <button className="btn btn-ghost" onClick={() => setStatus(b._id, 'rejected')}>Reject</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'restaurants' && (
        <div className="stack">
          {restaurants.length === 0 && <p className="empty">You have not added a restaurant yet.</p>}
          {restaurants.map((r) => (
            <div key={r._id} className="card pad row">
              <div>
                <h3>{r.name}</h3>
                <p className="muted">{r.cuisine} - {r.city} - {r.totalTables} tables x {r.seatsPerTable} seats</p>
              </div>
              <div className="row-right">
                <span className={`badge ${r.isApproved ? 'confirmed' : 'pending'}`}>{r.isApproved ? 'live' : 'awaiting approval'}</span>
                <button className="btn btn-ghost" onClick={() => remove(r._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'add' && (
        <form onSubmit={create} className="card pad stack">
          <div className="two">
            <label>Name<input required value={form.name} onChange={set('name')} /></label>
            <label>Cuisine<input required placeholder="Bangladeshi, Chinese..." value={form.cuisine} onChange={set('cuisine')} /></label>
            <label>City<input required value={form.city} onChange={set('city')} /></label>
            <label>Address<input value={form.address} onChange={set('address')} /></label>
            <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
            <label>Image URL<input placeholder="https://..." value={form.image} onChange={set('image')} /></label>
            <label>Total tables<input type="number" min="1" value={form.totalTables} onChange={set('totalTables')} /></label>
            <label>Seats per table<input type="number" min="1" value={form.seatsPerTable} onChange={set('seatsPerTable')} /></label>
            <label>Latitude<input placeholder="23.8150" value={form.lat} onChange={set('lat')} /></label>
            <label>Longitude<input placeholder="90.3550" value={form.lng} onChange={set('lng')} /></label>
          </div>
          <p className="muted small">Right-click your branch in Google Maps to copy its latitude and longitude. Both are needed to appear in nearby results.</p>
          <label>Time slots (comma separated, 24h)<input value={form.timeSlots} onChange={set('timeSlots')} /></label>
          <label>Description<textarea value={form.description} onChange={set('description')} /></label>
          <label>Menu (one item per line: name | price)<textarea rows={4} value={form.menu} onChange={set('menu')} /></label>
          <button className="btn">Submit for approval</button>
        </form>
      )}
    </>
  );
}
