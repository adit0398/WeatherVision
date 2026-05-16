/* ============================================================
   AGENT 3 — API & DATA ENGINEER
   api.js — OpenWeather API Integration Layer
   ============================================================ */

'use strict';

const API = (() => {
  // ─────────────────────────────────────────────────────────
  // CONFIGURATION
  // ─────────────────────────────────────────────────────────

  /**
   * 🔑 IMPORTANT: Replace with your OpenWeatherMap API key.
   * Get a free key at: https://home.openweathermap.org/api_keys
   * Free tier includes: Current Weather + 5-Day Forecast + Geocoding
   */
  const API_KEY = '9340d41498358e5baf7118b8faf9b5b2'; // ← Replace this!

  const BASE_URLS = {
    current: 'https://api.openweathermap.org/data/2.5/weather',
    forecast: 'https://api.openweathermap.org/data/2.5/forecast',
    geocoding: 'https://api.openweathermap.org/geo/1.0/direct',
    reverse: 'https://api.openweathermap.org/geo/1.0/reverse',
    airQuality: 'https://api.openweathermap.org/data/2.5/air_pollution',
  };

  const REQUEST_TIMEOUT_MS = 10000; // 10 seconds
  const MAX_RETRIES = 2;

  // ─────────────────────────────────────────────────────────
  // CACHE (in-memory, TTL-based)
  // ─────────────────────────────────────────────────────────
  const cache = new Map();
  const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

  function _cacheGet(key) {
    if (!cache.has(key)) return null;
    const { data, ts } = cache.get(key);
    if (Date.now() - ts > CACHE_TTL) { cache.delete(key); return null; }
    return data;
  }

  function _cacheSet(key, data) {
    cache.set(key, { data, ts: Date.now() });
  }

  // ─────────────────────────────────────────────────────────
  // CORE FETCH WITH TIMEOUT + RETRY
  // ─────────────────────────────────────────────────────────
  async function _fetchWithTimeout(url, timeout = REQUEST_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      return res;
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') throw new Error('Request timed out. Check your connection.');
      throw err;
    }
  }

  async function _fetchWithRetry(url, retries = MAX_RETRIES) {
    // Check cache first
    const cached = _cacheGet(url);
    if (cached) return cached;

    let lastErr;
    for (let i = 0; i <= retries; i++) {
      try {
        const res = await _fetchWithTimeout(url);

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          const msg = _parseApiError(res.status, errBody);
          throw new Error(msg);
        }

        const data = await res.json();
        _cacheSet(url, data);
        return data;

      } catch (err) {
        lastErr = err;
        // Don't retry on 4xx errors (client mistakes)
        if (err.message && (
          err.message.includes('not found') ||
          err.message.includes('Invalid API key') ||
          err.message.includes('unauthorized')
        )) break;

        if (i < retries) {
          // Exponential backoff
          await new Promise(r => setTimeout(r, 500 * Math.pow(2, i)));
        }
      }
    }
    throw lastErr;
  }

  function _parseApiError(status, body) {
    const msg = body?.message || '';
    const map = {
      401: 'Invalid API key. Please check your OpenWeather API key.',
      404: 'City not found. Please check the spelling and try again.',
      429: 'Too many requests. Please wait a moment and try again.',
      500: 'Weather service is temporarily unavailable. Try again later.',
    };
    return map[status] || msg || `Weather service error (${status}).`;
  }

  // ─────────────────────────────────────────────────────────
  // BUILD URL HELPER
  // ─────────────────────────────────────────────────────────
  function _buildUrl(base, params = {}) {
    const merged = { appid: API_KEY, units: 'metric', ...params };
    const qs = Object.entries(merged)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    return `${base}?${qs}`;
  }

  // ─────────────────────────────────────────────────────────
  // PUBLIC API METHODS
  // ─────────────────────────────────────────────────────────

  /**
   * Fetch current weather by city name
   */
  async function getCurrentWeatherByCity(city) {
    const url = _buildUrl(BASE_URLS.current, { q: city });
    return _fetchWithRetry(url);
  }

  /**
   * Fetch current weather by geographic coordinates
   */
  async function getCurrentWeatherByCoords(lat, lon) {
    const url = _buildUrl(BASE_URLS.current, { lat, lon });
    return _fetchWithRetry(url);
  }

  /**
   * Fetch 5-day / 3-hour forecast by city name
   */
  async function getForecastByCity(city) {
    const url = _buildUrl(BASE_URLS.forecast, { q: city, cnt: 40 });
    return _fetchWithRetry(url);
  }

  /**
   * Fetch 5-day forecast by coordinates
   */
  async function getForecastByCoords(lat, lon) {
    const url = _buildUrl(BASE_URLS.forecast, { lat, lon, cnt: 40 });
    return _fetchWithRetry(url);
  }

  /**
   * Geocoding: city name → coordinates list
   */
  async function geocodeCity(city, limit = 5) {
    const url = _buildUrl(BASE_URLS.geocoding, { q: city, limit });
    return _fetchWithRetry(url);
  }

  /**
   * Reverse Geocoding: coords → city info
   */
  async function reverseGeocode(lat, lon) {
    const url = _buildUrl(BASE_URLS.reverse, { lat, lon, limit: 1 });
    return _fetchWithRetry(url);
  }

  /**
   * Air Quality Index
   */
  async function getAirQuality(lat, lon) {
    const url = _buildUrl(BASE_URLS.airQuality, { lat, lon });
    return _fetchWithRetry(url);
  }

  /**
   * Clear cache (for testing / manual refresh)
   */
  function clearCache() {
    cache.clear();
  }

  /**
   * Check if API key is configured
   */
  function isConfigured() {
    return API_KEY !== 'YOUR_API_KEY_HERE' && API_KEY.trim().length > 10;
  }

  // ─────────────────────────────────────────────────────────
  // EXPORTS
  // ─────────────────────────────────────────────────────────
  return {
    getCurrentWeatherByCity,
    getCurrentWeatherByCoords,
    getForecastByCity,
    getForecastByCoords,
    geocodeCity,
    reverseGeocode,
    getAirQuality,
    clearCache,
    isConfigured,
  };
})();
