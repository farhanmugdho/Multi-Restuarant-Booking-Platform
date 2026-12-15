import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/admin/stats').then((r) => setStats(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/admin/restaurants').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(() => { load(); }, []);

  const toggle = async (r) => {
    await api.patch(`/admin/restaurants/${r._id}/approve`, { isApproved: !r.isApproved });
    load();
  };

  return (
    <>
      <h1>Admin</h1>
      {error && <p className="alert">{error}</p>}
      {stats && (
        <div className="stats">
          <div className="card pad"><strong>{stats.users}</strong><span className="muted">Users</span></div>
          <div className="card pad"><strong>{stats.restaurants}</strong><span className="muted">Restaurants</span></div>
          <div className="card pad"><strong>{stats.bookings}</strong><span className="muted">Bookings</span></div>
          <div className="card pad"><strong>{stats.pending}</strong><span className="muted">Awaiting approval</span></div>
        </div>
      )}
      <h2>Restaurants</h2>
      <div className="stack">
        {list.map((r) => (
          <div key={r._id} className="card pad row">
            <div>
              <h3>{r.name}</h3>
              <p className="muted">{r.cuisine} - {r.city} - owner: {r.owner?.name} ({r.owner?.email})</p>
            </div>
            <div className="row-right">
              <span className={`badge ${r.isApproved ? 'confirmed' : 'pending'}`}>{r.isApproved ? 'live' : 'pending'}</span>
              <button className={r.isApproved ? 'btn btn-ghost' : 'btn'} onClick={() => toggle(r)}>
                {r.isApproved ? 'Unpublish' : 'Approve'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
