import { useEffect, useRef, useState } from 'react';
import { loadGoogleMaps } from '../googleMaps.js';
import { DEFAULT_ORIGIN } from '../distance.js';

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const positionFor = (r) => {
  const c = r?.location?.coordinates;
  if (!Array.isArray(c) || c.length < 2) return null;
  return { lat: c[1], lng: c[0] };
};

export default function GoogleMap({ restaurants = [], center, height = 360 }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const mapsRef = useRef(null);
  const markersRef = useRef([]);
  const [error, setError] = useState('');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!apiKey) return undefined;
    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then((maps) => {
        if (cancelled || !containerRef.current) return;
        mapsRef.current = maps;
        mapRef.current = new maps.Map(containerRef.current, {
          center: center || { lat: DEFAULT_ORIGIN.lat, lng: DEFAULT_ORIGIN.lng },
          zoom: 12,
          gestureHandling: 'cooperative',
        });
        setMapReady(true);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Google Maps could not be loaded');
      });
    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
      mapRef.current = null;
      mapsRef.current = null;
      setMapReady(false);
    };
    // The map is created once; markers are updated separately below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  useEffect(() => {
    const map = mapRef.current;
    const maps = mapsRef.current;
    if (!map || !maps) return;

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    const bounds = new maps.LatLngBounds();

    restaurants.forEach((r) => {
      const position = positionFor(r);
      if (!position) return;
      const marker = new maps.Marker({ map, position, title: r.name });
      const info = new maps.InfoWindow();
      const content = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = r.name;
      content.appendChild(title);
      if (r.city || r.address) {
        const address = document.createElement('div');
        address.textContent = [r.city, r.address].filter(Boolean).join(', ');
        content.appendChild(address);
      }
      if (r.mapsUrl) {
        const link = document.createElement('a');
        link.href = r.mapsUrl;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = 'Open in Google Maps';
        content.appendChild(link);
      }
      marker.addListener('click', () => info.open(map, marker));
      info.setContent(content);
      markersRef.current.push(marker);
      bounds.extend(position);
    });

    if (center) map.setCenter(center);
    if (!bounds.isEmpty()) {
      if (markersRef.current.length === 1) map.setZoom(14);
      else map.fitBounds(bounds, 50);
    }
  }, [restaurants, center, mapReady]);

  if (!apiKey || error) {
    return (
      <div className="map-panel map-fallback" style={{ height }}>
        {error || 'Interactive map is not configured yet.'}
      </div>
    );
  }

  return <div className="map-panel" ref={containerRef} style={{ height }} />;
}
