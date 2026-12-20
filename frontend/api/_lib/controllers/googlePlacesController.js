import mongoose from 'mongoose';
import Restaurant from '../models/Restaurant.js';
import { asyncHandler } from '../middleware/error.js';

// Google Maps Platform integration. The browser key is only used for the map
// itself; these server calls use GOOGLE_MAPS_SERVER_KEY, which stays hidden.

const PLACES_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.googleMapsUri',
  'places.rating',
  'places.userRatingCount',
  'places.internationalPhoneNumber',
  'places.businessStatus',
].join(',');

const MAX_ENRICH = 25;
const MAX_DESTINATIONS = 20;
const CACHE_TTL_MS = 5 * 60 * 1000;
const travelCache = new Map();

const parseCoord = (v) => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim()) return Number(v);
  return NaN;
};

const hasSetupSecret = (req, res) => {
  const secret = req.query.secret || req.headers['x-setup-secret'];
  if (!process.env.SETUP_SECRET || secret !== process.env.SETUP_SECRET) {
    res.status(404).json({ message: 'Not found' });
    return false;
  }
  return true;
};

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data?.error?.message || data?.error?.status || response.statusText;
    throw Object.assign(new Error(`Google Maps request failed: ${detail}`), { status: 502 });
  }
  return data;
};

async function textSearch(query, key) {
  const data = await fetchJson('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': PLACES_FIELD_MASK,
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: 1 }),
  });
  if (data.error) throw new Error(data.error.message || 'Places API error');
  return data.places?.[0] || null;
}

// Protected admin utility: resolve curated listings to real Google Places.
// Call in small batches, e.g. /api/google/places/enrich?secret=...&limit=10
export const enrichPlaces = asyncHandler(async (req, res) => {
  if (!hasSetupSecret(req, res)) return;
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key) return res.status(503).json({ message: 'GOOGLE_MAPS_SERVER_KEY is not configured' });

  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), MAX_ENRICH);
  const skip = Math.max(parseInt(req.query.start, 10) || 0, 0);
  const all = String(req.query.all || '').toLowerCase() === 'true';
  const filter = { isApproved: true };
  if (!all) filter.placeId = { $exists: false };

  const restaurants = await Restaurant.find(filter).sort({ seedKey: 1 }).skip(skip).limit(limit);
  let updated = 0;
  let notFound = 0;
  let failed = 0;
  let closed = 0;

  for (const r of restaurants) {
    const query = [r.name, r.address, r.city, 'Dhaka', 'Bangladesh'].filter(Boolean).join(', ');
    try {
      const place = await textSearch(query, key);
      if (!place) {
        notFound += 1;
        continue;
      }
      if (place.businessStatus === 'CLOSED_PERMANENTLY') {
        closed += 1;
        continue;
      }

      const patch = { placeId: place.id, placeVerifiedAt: new Date() };
      if (place.googleMapsUri) patch.mapsUrl = place.googleMapsUri;
      if (place.formattedAddress) patch.address = place.formattedAddress;
      if (place.internationalPhoneNumber) patch.phone = place.internationalPhoneNumber;
      if (Number.isFinite(place.location?.latitude) && Number.isFinite(place.location?.longitude)) {
        patch.location = {
          type: 'Point',
          coordinates: [place.location.longitude, place.location.latitude],
        };
      }
      if (Number.isFinite(place.rating)) patch.rating = place.rating;
      if (Number.isFinite(place.userRatingCount)) patch.numReviews = place.userRatingCount;

      await Restaurant.updateOne({ _id: r._id }, { $set: patch });
      updated += 1;
    } catch (err) {
      // Billing/permission errors affect every later item; stop immediately.
      if (/billing|permission|quota|api key/i.test(err.message)) throw err;
      failed += 1;
    }
  }

  res.json({
    message: 'Google Places enrichment complete',
    updated,
    notFound,
    closed,
    failed,
    processed: restaurants.length,
    start: skip,
    limit,
  });
});

// Public: road distance and travel time for the restaurants currently shown.
// Returns {} when the server key is absent so the UI can fall back to straight-line km.
export const travelTimes = asyncHandler(async (req, res) => {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key) return res.status(503).json({ message: 'GOOGLE_MAPS_SERVER_KEY is not configured' });

  const lat = parseCoord(req.query.lat);
  const lng = parseCoord(req.query.lng);
  if (![lat, lng].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return res.status(400).json({ message: 'Invalid location' });
  }

  const ids = String(req.query.ids || '')
    .split(',')
    .map((id) => id.trim())
    .filter(mongoose.isValidObjectId)
    .slice(0, MAX_DESTINATIONS);
  if (!ids.length) return res.json({ origin: { lat, lng }, items: {} });

  const mode = ['driving', 'walking', 'bicycling', 'transit'].includes(req.query.mode)
    ? req.query.mode
    : process.env.GOOGLE_MAPS_DISTANCE_MODE || 'driving';

  const restaurants = await Restaurant.find({ _id: { $in: ids }, isApproved: true })
    .select('placeId location name');
  const order = new Map(ids.map((id, i) => [id, i]));
  restaurants.sort((a, b) => order.get(String(a._id)) - order.get(String(b._id)));

  const destinations = restaurants.map((r) => {
    const c = r.location?.coordinates;
    return r.placeId
      ? `place_id:${r.placeId}`
      : `${c?.[1]},${c?.[0]}`;
  });
  if (!destinations.length) return res.json({ origin: { lat, lng }, items: {} });

  const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)}|${mode}|${destinations.join('|')}`;
  const cached = travelCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return res.json(cached.data);

  const params = new URLSearchParams({
    origins: `${lat},${lng}`,
    destinations: destinations.join('|'),
    mode,
    units: 'metric',
    key,
  });
  const data = await fetchJson(`https://maps.googleapis.com/maps/api/distancematrix/json?${params}`);
  if (data.status && !['OK', 'ZERO_RESULTS'].includes(data.status)) {
    return res.status(502).json({ message: `Google Maps: ${data.status}${data.error_message ? ` - ${data.error_message}` : ''}` });
  }

  const elements = data.rows?.[0]?.elements || [];
  const items = {};
  restaurants.forEach((r, i) => {
    const e = elements[i];
    if (e?.status !== 'OK') return;
    items[String(r._id)] = {
      durationText: e.duration?.text || '',
      durationValue: e.duration?.value ?? null,
      distanceText: e.distance?.text || '',
      distanceValue: e.distance?.value ?? null,
      mode,
    };
  });

  const result = { origin: { lat, lng }, mode, items };
  travelCache.set(cacheKey, { at: Date.now(), data: result });
  res.json(result);
});
