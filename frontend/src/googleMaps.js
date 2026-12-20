// Loads the Maps JavaScript API once. The key is intentionally public (VITE_)
// and must be restricted in Google Cloud to this site's domains.

let loader = null;

export function loadGoogleMaps(apiKey) {
  if (!apiKey) return Promise.reject(new Error('Google Maps API key is missing'));
  if (typeof window === 'undefined') return Promise.reject(new Error('Browser only'));
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);

  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&loading=async`;
      script.async = true;
      script.defer = true;
      script.onload = async () => {
        try {
          if (window.google?.maps?.importLibrary) {
            await window.google.maps.importLibrary('maps');
          }
          resolve(window.google.maps);
        } catch (err) {
          reject(err);
        }
      };
      script.onerror = () => reject(new Error('Could not load Google Maps'));
      document.head.appendChild(script);
    }).catch((err) => {
      loader = null;
      throw err;
    });
  }
  return loader;
}
