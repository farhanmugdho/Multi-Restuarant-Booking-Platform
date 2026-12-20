import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { mapsUrl } from '../maps.js';
import GoogleMap from '../components/GoogleMap.jsx';
import { distanceFor, formatDistance, loadOrigin } from '../distance.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function RestaurantDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [date, setDate] = useState(today());
  const [slots, setSlots] = useState([]);
  const [booking, setBooking] = useState({ timeSlot: '', guests: 2, note: '' });
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [origin] = useState(() => loadOrigin());
  const [travel, setTravel] = useState(null);

  const load = () =>
    api.get(`/restaurants/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    api.get(`/restaurants/${id}/availability`, { params: { date } })
      .then((r) => setSlots(r.data))
      .catch(() => setSlots([]));
    setBooking((b) => ({ ...b, timeSlot: '' }));
  }, [id, date]);

  useEffect(() => {
    const restaurantId = data?.restaurant?._id;
    if (!restaurantId) return undefined;
    const controller = new AbortController();
    api
      .get('/restaurants/travel-time', {
        params: { lat: origin.lat, lng: origin.lng, ids: restaurantId },
        signal: controller.signal,
      })
      .then((r) => setTravel(r.data?.items?.[restaurantId] || null))
      .catch(() => setTravel(null));
    return () => controller.abort();
  }, [data, origin]);

  if (error) return <p className="alert">{error}</p>;
  if (!data) return <p className="empty">Loading...</p>;
  const { restaurant: r, reviews } = data;
  const distanceKm = distanceFor(r, origin);
  const c = r.location?.coordinates;
  const mapCenter = Array.isArray(c) && c.length >= 2 ? { lat: c[1], lng: c[0] } : undefined;
  const mapRestaurants = useMemo(() => [r], [r]);

  const book = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    if (!user) return navigate('/login');
    try {
      await api.post('/bookings', { restaurantId: r._id, date, ...booking });
      setMsg('Booking sent. The restaurant will confirm it soon. Check My bookings for the status.');
      api.get(`/restaurants/${id}/availability`, { params: { date } }).then((x) => setSlots(x.data));
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const sendReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/restaurants/${id}/reviews`, review);
      setReview({ rating: 5, comment: '' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="details">
      <div className="details-main">
        <div className="banner" style={r.image ? { backgroundImage: `url(${r.image})` } : undefined} />
        <h1>{r.name}</h1>
        <p className="muted">{r.cuisine} - {r.city}{r.address && `, ${r.address}`}{r.phone && ` - ${r.phone}`}</p>
        {travel?.durationText && travel?.distanceText ? (
          <p className="dist">
            {travel.durationText} {travel.mode === 'driving' ? 'drive' : travel.mode} · {travel.distanceText} by road · {origin.label}
          </p>
        ) : Number.isFinite(distanceKm) ? (
          <p className="dist">{formatDistance(distanceKm)} · {origin.label}</p>
        ) : null}
        <p><a className="map-link" href={mapsUrl(r)} target="_blank" rel="noreferrer">Open in Google Maps</a></p>
        <GoogleMap restaurants={mapRestaurants} center={mapCenter} height={280} />
        <p className="rating">{r.numReviews ? `${r.rating} / 5 from ${r.numReviews} reviews` : 'No reviews yet'}</p>
        <p>{r.description}</p>

        {r.menu?.length > 0 && (
          <>
            <h2>Menu</h2>
            <ul className="menu">
              {r.menu.map((m, i) => (
                <li key={i}><span>{m.name}</span><span>{m.price} BDT</span></li>
              ))}
            </ul>
          </>
        )}

        <h2>Reviews</h2>
        {reviews.length === 0 && <p className="muted">Be the first to review this restaurant.</p>}
        {reviews.map((v) => (
          <div key={v._id} className="review">
            <strong>{v.user?.name}</strong> <span className="rating">{v.rating} / 5</span>
            {v.comment && <p>{v.comment}</p>}
          </div>
        ))}
        {user?.role === 'customer' && (
          <form onSubmit={sendReview} className="stack card pad">
            <label>Your rating
              <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>Comment<textarea value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} /></label>
            <button className="btn btn-ghost">Post review</button>
          </form>
        )}
      </div>

      <aside className="card pad book-box">
        <h2>Book a table</h2>
        {msg && <p className="ok">{msg}</p>}
        {error && <p className="alert">{error}</p>}
        {user && user.role !== 'customer' ? (
          <p className="muted">Only customer accounts can book tables.</p>
        ) : (
          <form onSubmit={book} className="stack">
            <label>Date<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <div>
              <span className="label">Time</span>
              <div className="slots">
                {slots.map((s) => (
                  <button
                    type="button"
                    key={s.slot}
                    disabled={s.tablesLeft === 0}
                    className={`slot ${booking.timeSlot === s.slot ? 'active' : ''}`}
                    onClick={() => setBooking({ ...booking, timeSlot: s.slot })}
                  >
                    {s.slot}
                    <small>{s.tablesLeft === 0 ? 'Full' : `${s.tablesLeft} left`}</small>
                  </button>
                ))}
              </div>
            </div>
            <label>Guests (a table seats {r.seatsPerTable})
              <input type="number" min="1" max="50" value={booking.guests} onChange={(e) => setBooking({ ...booking, guests: e.target.value })} required />
            </label>
            <label>Note (optional)<input value={booking.note} onChange={(e) => setBooking({ ...booking, note: e.target.value })} /></label>
            <button className="btn" disabled={!booking.timeSlot}>{user ? 'Book table' : 'Log in to book'}</button>
          </form>
        )}
      </aside>
    </div>
  );
}
