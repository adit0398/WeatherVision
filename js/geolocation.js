/* ============================================================
   AGENT 3 — API & DATA ENGINEER
   geolocation.js — Browser Geolocation + Reverse Geocoding
   ============================================================ */

'use strict';

const GeoLocation = (() => {
  const GEO_OPTIONS = {
    enableHighAccuracy: false,
    timeout: 10000,
    maximumAge: 5 * 60 * 1000, // 5 min cache
  };

  /**
   * Get user's current position via browser geolocation API.
   * Returns a Promise<{ lat, lon, city? }>
   */
  function getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Geolocation is not supported by your browser.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: parseFloat(pos.coords.latitude.toFixed(4)),
          lon: parseFloat(pos.coords.longitude.toFixed(4)),
        }),
        (err) => {
          const messages = {
            1: 'Location access denied. Please allow location permissions.',
            2: 'Location unavailable. Check your connection.',
            3: 'Location request timed out.',
          };
          reject(new Error(messages[err.code] || 'Could not get your location.'));
        },
        GEO_OPTIONS
      );
    });
  }

  /**
   * Get city name from coordinates via reverse geocoding API.
   * Returns city name string or null.
   */
  async function getCityFromCoords(lat, lon) {
    try {
      const data = await API.reverseGeocode(lat, lon);
      if (data && data.length > 0) {
        const place = data[0];
        return place.local_names?.en || place.name;
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  /**
   * Full auto-detect flow:
   * 1. Get coordinates
   * 2. Reverse geocode to city
   * 3. Return { lat, lon, city }
   */
  async function detectLocation() {
    const coords = await getCurrentPosition();
    const city   = await getCityFromCoords(coords.lat, coords.lon);
    return { ...coords, city };
  }

  return {
    getCurrentPosition,
    getCityFromCoords,
    detectLocation,
  };
})();
