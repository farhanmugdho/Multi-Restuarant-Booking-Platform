// Google Maps links need no API key. Use exact coordinates when we have them,
// otherwise fall back to a name/address search.
export function mapsUrl(r) {
  const c = r?.location?.coordinates;
  if (Array.isArray(c) && c.length === 2 && c.every(Number.isFinite)) {
    return `https://www.google.com/maps/search/?api=1&query=${c[1]},${c[0]}`;
  }
  const query = [r?.name, r?.address, r?.city].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
