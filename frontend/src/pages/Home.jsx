import { useEffect, useMemo, useRef, useState } from 'react';
import api, { errMsg } from '../api.js';
import RestaurantCard from '../components/RestaurantCard.jsx';
import GoogleMap from '../components/GoogleMap.jsx';
import { distanceFor, loadOrigin, saveOrigin } from '../distance.js';

// Approximate centres of well-known Dhaka areas, used when browser location is
// denied or unavailable. Replace with verified branch coordinates as you collect them.
const AREAS = [
  { value: '', label: 'Choose an area' },
  { value: '23.8260,90.3570', label: 'Mirpur 1' },
  { value: '23.8225,90.3600', label: 'Mirpur 2' },
  { value: '23.8102,90.3718', label: 'Mirpur 10' },
  { value: '23.8174,90.3660', label: 'Mirpur 11' },
  { value: '23.8280,90.3635', label: 'Mirpur 12' },
  { value: '23.8365,90.3695', label: 'Mirpur DOHS' },
  { value: '23.8240,90.3641', label: 'Pallabi' },
  { value: '23.8750,90.3860', label: 'Uttara' },
  { value: '23.7980,90.4060', label: 'Banani' },
  { value: '23.7920,90.4130', label: 'Gulshan' },
  { value: '23.8103,90.3649', label: 'Dhanmondi' },
  { value: '23.7710,90.3710', label: 'Mohammadpur' },
  { value: '23.8400,90.4280', label: 'Bashundhara R/A' },
  { value: '23.7590,90.4260', label: 'Badda' },
  { value: '23.7280,90.4140', label: 'Motijheel' },
  { value: '23.7100,90.4070', label: 'Old Dhaka' },
  { value: '23.7580,90.3850', label: 'Farmgate' },
  { value: '23.7350,90.4240', label: 'Khilgaon' },
  { value: '23.7520,90.4170', label: 'Rampura' },
  { value: '23.7480,90.4270', label: 'Banasree' },
  { value: '23.7550,90.3990', label: 'Moghbazar' },
  { value: '23.7770,90.3730', label: 'Shyamoli' },
  { value: '23.7790,90.4050', label: 'Tejgaon' },
  { value: '23.7520,90.4050', label: 'Malibagh' },
];

export default function Home() {
  const [filters, setFilters] = useState({ q: '', city: '', cuisine: '' });
  const [options, setOptions] = useState({ cities: [], cuisines: [] });
  const [list, setList] = useState([]);
  const [travel, setTravel] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [origin, setOrigin] = useState(() => loadOrigin());
  const [coords, setCoords] = useState(() => {
    const o = loadOrigin();
    return { lat: o.lat, lng: o.lng };
  });
  const [radius, setRadius] = useState(5000);
  const [nearbyMode, setNearbyMode] = useState(false);
  const [locating, setLocating] = useState(false);
  const watchId = useRef(null);

  const stopWatching = () => {
    if (watchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  };

  const setReference = (next) => {
    setOrigin(next);
    setCoords({ lat: next.lat, lng: next.lng });
    saveOrigin(next);
  };

  useEffect(() => () => stopWatching(), []);

  useEffect(() => {
    api
      .get('/restaurants/filters')
      .then((r) => {
        const d = r.data && typeof r.data === 'object' && !Array.isArray(r.data) ? r.data : {};
        setOptions({
          cities: Array.isArray(d.cities) ? d.cities : [],
          cuisines: Array.isArray(d.cuisines) ? d.cuisines : [],
        });
      })
      .catch(() => {});
  }, []);

  // Directory search is paused while the nearby view is active.
  useEffect(() => {
    if (nearbyMode) return;
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      api
        .get('/restaurants', { params: filters })
        .then((r) => {
          if (!Array.isArray(r.data)) {
            throw new Error('API is not available. Deploy the backend and set VITE_API_URL to your backend /api URL.');
          }
          if (!cancelled) {
            setList(r.data);
            setError('');
          }
        })
        .catch((e) => {
          if (!cancelled) {
            setList([]);
            setError(errMsg(e));
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [filters, nearbyMode]);

  // Nearby request — after the user picks an area, shares location, or changes radius.
  useEffect(() => {
    if (!nearbyMode || !coords) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api
      .get('/restaurants/nearby', {
        params: { lat: coords.lat, lng: coords.lng, radius, ...filters },
        signal: controller.signal,
      })
      .then((r) => setList(r.data))
      .catch((e) => {
        if (e.name !== 'CanceledError' && e.name !== 'AbortError') {
          setList([]);
          setError(errMsg(e));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [coords, radius, nearbyMode, filters]);

  // Road distance/travel time is optional. If no server key is configured the
  // endpoint returns 503 and the straight-line distance remains visible.
  useEffect(() => {
    if (!nearbyMode || !coords || !list.length) {
      setTravel({});
      return undefined;
    }
    const ids = list.slice(0, 20).map((r) => r._id).join(',');
    const controller = new AbortController();
    api
      .get('/restaurants/travel-time', {
        params: { lat: coords.lat, lng: coords.lng, ids },
        signal: controller.signal,
      })
      .then((r) => setTravel(r.data?.items || {}))
      .catch(() => setTravel({}));
    return () => controller.abort();
  }, [list, coords, nearbyMode]);

  function locate() {
    if (!navigator.geolocation) {
      setError('Location is unavailable. Choose an area below instead.');
      return;
    }
    stopWatching();
    setFilters((f) => ({ ...f, city: '' }));
    setNearbyMode(true);
    setLocating(true);
    setError('');
    watchId.current = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setCoords((prev) => {
          // Ignore tiny GPS jitter so the list doesn't reload constantly.
          if (prev) {
            const north = (coords.latitude - prev.lat) * 111;
            const east = (coords.longitude - prev.lng) * 111 * Math.cos((prev.lat * Math.PI) / 180);
            if (Math.hypot(north, east) < 0.2) return prev;
          }
          return { lat: coords.latitude, lng: coords.longitude };
        });
        setReference({ lat: coords.latitude, lng: coords.longitude, label: 'your location' });
        setLocating(false);
      },
      () => {
        setError('Location denied or unavailable. Choose an area below or browse all restaurants.');
        setLocating(false);
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  }

  function chooseArea(e) {
    const value = e.target.value;
    const area = AREAS.find((a) => a.value === value);
    if (!value || !area) return;
    stopWatching();
    const [lat, lng] = value.split(',').map(Number);
    setReference({ lat, lng, label: area.label });
    setFilters((f) => ({ ...f, city: area.label }));
    setNearbyMode(true);
    setError('');
  }

  function changeRadius(e) {
    // The radius control now activates the distance search by itself. It uses
    // the chosen area, the last shared location, or the default Dhaka origin.
    setRadius(Number(e.target.value));
    setNearbyMode(true);
    setError('');
  }

  function browseAll() {
    stopWatching();
    setNearbyMode(false);
    setFilters((f) => ({ ...f, city: '' }));
    setError('');
  }

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  // Nearby responses already include an exact distance. Directory responses do
  // not, so calculate one from the current origin and show it everywhere.
  const visibleList = useMemo(
    () => list.map((r) => {
      const km = typeof r.distanceKm === 'number' ? r.distanceKm : distanceFor(r, origin);
      return Number.isFinite(km) ? { ...r, distanceKm: km } : r;
    }),
    [list, origin]
  );

  return (
    <>
      <section className="hero">
        <h1>Your table is waiting.</h1>
        <p className="muted">Search restaurants, pick a time and book in under a minute.</p>
        <div className="nearby">
          <button type="button" onClick={locate} disabled={locating}>
            {locating ? 'Finding you...' : 'Use / update my location'}
          </button>
          <select value={radius} onChange={changeRadius} aria-label="Search radius">
            {[1, 3, 5, 10, 20].map((km) => (
              <option key={km} value={km * 1000}>Within {km} km</option>
            ))}
          </select>
          <select
            value={AREAS.find((a) => a.label === filters.city)?.value || ''}
            onChange={chooseArea}
            aria-label="Choose an area"
          >
            {AREAS.map((area) => (
              <option key={area.value} value={area.value} disabled={!area.value}>{area.label}</option>
            ))}
          </select>
          {nearbyMode && <button type="button" className="ghost" onClick={browseAll}>Browse all</button>}
        </div>
        {nearbyMode && coords && (
          <p className="muted small">
            Near {origin.label} ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}) — straight-line distance, not travel time.
            {watchId.current !== null && ' Results follow you as you move.'}
          </p>
        )}
        <div className="filters">
          <input placeholder="Search by restaurant name" value={filters.q} onChange={set('q')} />
          <select value={filters.cuisine} onChange={set('cuisine')}>
            <option value="">All cuisines</option>
            {options.cuisines.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <GoogleMap
          restaurants={visibleList}
          center={coords ? { lat: coords.lat, lng: coords.lng } : undefined}
        />
      </section>

      {error && <p className="alert" role="alert">{error}</p>}
      {loading ? (
        <p className="empty">Loading restaurants...</p>
      ) : list.length === 0 ? (
        <p className="empty">
          {nearbyMode ? 'No restaurants found within this distance.' : 'No restaurants match your search. Try clearing a filter.'}
        </p>
      ) : (
        <div className="grid">{visibleList.map((r) => <RestaurantCard key={r._id} r={r} originLabel={origin.label} travel={travel[r._id]} />)}</div>
      )}
    </>
  );
}
