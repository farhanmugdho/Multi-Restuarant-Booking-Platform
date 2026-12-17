// Google Maps links need no API key.
//
// Prefer the stored link: for curated listings it opens the restaurant's real
// place page via its verified place ID (or an official short link). Never fall
// back to a bare "lat,lng" query — that only drops a pin. Search by the exact
// name + address instead so Maps resolves to the business itself.
export function mapsUrl(r) {
  if (r?.mapsUrl) return r.mapsUrl;

  const label = [r?.name, r?.address, r?.city, 'Dhaka'].filter(Boolean).join(', ');
  if (label.trim()) {
    const query = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label)}`;
    return r?.placeId ? `${query}&query_place_id=${encodeURIComponent(r.placeId)}` : query;
  }

  // Last resort for records with no name/address at all.
  const c = r?.location?.coordinates;
  if (Array.isArray(c) && c.length === 2 && c.every(Number.isFinite)) {
    return `https://www.google.com/maps/search/?api=1&query=${c[1]},${c[0]}`;
  }
  return 'https://www.google.com/maps';
}
