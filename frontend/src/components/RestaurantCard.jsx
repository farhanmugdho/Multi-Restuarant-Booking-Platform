import { Link } from 'react-router-dom';

export default function RestaurantCard({ r }) {
  return (
    <Link to={`/restaurants/${r._id}`} className="card rcard">
      <div className="thumb" style={r.image ? { backgroundImage: `url(${r.image})` } : undefined}>
        {!r.image && <span>{r.name[0]}</span>}
      </div>
      <div className="rcard-body">
        <h3>{r.name}</h3>
        <p className="muted">{r.cuisine} - {r.city}</p>
        {typeof r.distanceKm === 'number' && <p className="dist">{r.distanceKm.toFixed(1)} km away</p>}
        <p className="rating">{r.numReviews ? `${r.rating} / 5 (${r.numReviews})` : 'No reviews yet'}</p>
      </div>
    </Link>
  );
}
