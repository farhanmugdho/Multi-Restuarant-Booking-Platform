import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import RestaurantCard from '../components/RestaurantCard.jsx';

export default function Home() {
  const [filters, setFilters] = useState({ q: '', city: '', cuisine: '' });
  const [options, setOptions] = useState({ cities: [], cuisines: [] });
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/restaurants/filters').then((r) => setOptions(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .get('/restaurants', { params: filters })
        .then((r) => { setList(r.data); setError(''); })
        .catch((e) => setError(errMsg(e)))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [filters]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <>
      <section className="hero">
        <h1>Your table is waiting.</h1>
        <p className="muted">Search restaurants, pick a time and book in under a minute.</p>
        <div className="filters">
          <input placeholder="Search by restaurant name" value={filters.q} onChange={set('q')} />
          <select value={filters.city} onChange={set('city')}>
            <option value="">All cities</option>
            {options.cities.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={filters.cuisine} onChange={set('cuisine')}>
            <option value="">All cuisines</option>
            {options.cuisines.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </section>

      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="empty">Loading restaurants...</p>
      ) : list.length === 0 ? (
        <p className="empty">No restaurants match your search. Try clearing a filter.</p>
      ) : (
        <div className="grid">{list.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
      )}
    </>
  );
}
