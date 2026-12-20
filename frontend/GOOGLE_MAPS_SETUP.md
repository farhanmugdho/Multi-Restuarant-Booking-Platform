# Google Maps setup

The existing “Open in Google Maps” links are public Maps URLs and need **no API key**.
The features below are optional enhancements.

## 1. Get a key

For production, in Google Cloud:

1. Create/select a project and enable billing.
2. Enable these APIs:
   - **Maps JavaScript API** — embedded map with markers.
   - **Places API (New)** — verified place IDs, coordinates, addresses, phone numbers.
   - **Distance Matrix API** — road distance and travel time.
3. Create an API key and restrict it:
   - API restrictions: only the APIs above.
   - Website restrictions: your Vercel domains, e.g. `multi-restaurant-booking-platform-rho.vercel.app/*`.

For testing only, Google also offers a **Maps Demo Key** (personal Google account, limited daily quota). It is not for production and does not cover every API used here.

## 2. Add Vercel environment variables

Project → Settings → Environment Variables:

```text
VITE_GOOGLE_MAPS_API_KEY=<browser key>
GOOGLE_MAPS_SERVER_KEY=<server key>
GOOGLE_MAPS_DISTANCE_MODE=driving
```

`VITE_GOOGLE_MAPS_API_KEY` is public in the browser bundle, so it **must** be domain-restricted.
`GOOGLE_MAPS_SERVER_KEY` is hidden and used only by the Vercel function.

Redeploy after adding them.

## 3. What each variable enables

| Variable | Feature |
|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Replaces the “Interactive map is not configured yet” panel with a real map and restaurant markers on Home and details pages. |
| `GOOGLE_MAPS_SERVER_KEY` + Places API (New) | Enables the Places enrichment endpoint below. |
| `GOOGLE_MAPS_SERVER_KEY` + Distance Matrix API | Replaces straight-line km with road distance and travel time on cards and details. |

If the server key is missing, the app silently falls back to the straight-line distances already shown.

## 4. Import real Google Places data

Call the protected endpoint in batches (10–25 at a time):

```text
GET https://multi-restaurant-booking-platform-rho.vercel.app/api/google/places/enrich?secret=<SETUP_SECRET>&limit=10&start=0
```

Repeat with `start=10`, `20`, … until `updated` is `0`. Use `&all=true` to refresh records that already have place IDs.

This stores:

- `placeId`
- verified coordinates
- formatted address and phone
- Google rating and review count
- an exact-place `mapsUrl`

Google recommends refreshing stored place IDs every 12 months:

```text
GET .../api/google/places/enrich?secret=<SETUP_SECRET>&limit=25&all=true
```

## 5. Cost notes

Google Maps Platform requires an active billing account for production, even if usage stays within free monthly allowances. Map loads, Places lookups, and Distance Matrix requests are billed separately. Keep the enrichment batch size small and the browser key restricted.
