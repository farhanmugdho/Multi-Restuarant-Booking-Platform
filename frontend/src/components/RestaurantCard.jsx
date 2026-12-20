import { Link } from 'react-router-dom';
import { mapsUrl } from '../maps.js';
import { formatDistance } from '../distance.js';

export default function RestaurantCard({ r, originLabel }) {
  const distance = Number.isFinite(r.distanceKm) ? formatDistance(r.distanceKm) : '';
  return (
    <div className="card rcard">
      <Link to={`/restaurants/${r._id}`} className="rcard-main">
        <div className="thumb" style={r.image ? { backgroundImage: `url(${r.image})` } : undefined}>
          {!r.image && <span>{r.name[0]}</span>}
        </div>
        <div className="rcard-body">
          <h3>{r.name}</h3>
          <p className="muted">{r.cuisine} - {r.city}</p>
          {distance && <p className="dist">{distance}{originLabel ? ` · ${originLabel}` : ''}</p>}
          <p className="rating">{r.numReviews ? `${r.rating} / 5 (${r.numReviews})` : 'No reviews yet'}</p>
        </div>
      </Link>
      <a className="map-link" href={mapsUrl(r)} target="_blank" rel="noreferrer">
        Open in Google Maps
      </a>
    </div>
  );
}
