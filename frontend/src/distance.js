// Shared distance helpers. The app never needs a Google Maps API key for this:
// all distances are computed locally from the restaurant GeoJSON coordinates.

const STORAGE_KEY = 'tablevexa:origin';

// Dhanmondi is used only until the user picks an area or shares their location.
// It has listings at every radius, so changing the radius is immediately useful.
export const DEFAULT_ORIGIN = Object.freeze({
  lat: 23.8103,
  lng: 90.3649,
  label: 'Dhanmondi',
});

const toRad = (deg) => (deg * Math.PI) / 180;

export function haversineKm(a, b) {
  if (!a || !b || !Number.isFinite(a.lat) || !Number.isFinite(a.lng) || !Number.isFinite(b.lat) || !Number.isFinite(b.lng)) {
    return null;
  }
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function distanceFor(restaurant, origin) {
  const c = restaurant?.location?.coordinates;
  if (!Array.isArray(c) || c.length < 2 || !origin) return null;
  return haversineKm({ lat: c[1], lng: c[0] }, origin);
}

export function formatDistance(km) {
  if (!Number.isFinite(km)) return '';
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  return `${km.toFixed(1)} km away`;
}

export function saveOrigin(origin) {
  if (typeof window === 'undefined' || !origin) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lat: origin.lat, lng: origin.lng, label: origin.label || DEFAULT_ORIGIN.label })
    );
  } catch {
    // Storage may be blocked; the in-memory value still works.
  }
}

export function loadOrigin() {
  if (typeof window === 'undefined') return { ...DEFAULT_ORIGIN };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Number.isFinite(saved?.lat) && Number.isFinite(saved?.lng)) {
        return {
          lat: saved.lat,
          lng: saved.lng,
          label: saved.label || DEFAULT_ORIGIN.label,
        };
      }
    }
  } catch {
    // Fall through to the default.
  }
  return { ...DEFAULT_ORIGIN };
}
