/* ============================================================
   AGENT 2 — FRONTEND CORE DEVELOPER
   storage.js — LocalStorage Abstraction Layer
   ============================================================ */

'use strict';

const Storage = (() => {
  const KEYS = {
    THEME:    'skycast_theme',
    UNIT:     'skycast_unit',
    RECENT:   'skycast_recent',
    FAVS:     'skycast_favorites',
    LAST_CITY:'skycast_last_city',
  };

  const MAX_RECENT = 8;
  const MAX_FAVS   = 12;

  // ── Core get/set ─────────────────────────────────────────

  function _get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function _set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  function _remove(key) {
    try { localStorage.removeItem(key); return true; }
    catch { return false; }
  }

  // ── Theme ─────────────────────────────────────────────────
  function getTheme()        { return _get(KEYS.THEME, 'dark'); }
  function setTheme(theme)   { return _set(KEYS.THEME, theme); }

  // ── Unit ──────────────────────────────────────────────────
  function getUnit()         { return _get(KEYS.UNIT, 'metric'); }
  function setUnit(unit)     { return _set(KEYS.UNIT, unit); }

  // ── Last City ─────────────────────────────────────────────
  function getLastCity()     { return _get(KEYS.LAST_CITY, null); }
  function setLastCity(city) { return _set(KEYS.LAST_CITY, city); }

  // ── Recent Searches ───────────────────────────────────────
  function getRecent() {
    return _get(KEYS.RECENT, []);
  }

  function addRecent(city) {
    if (!city || typeof city !== 'string') return;
    const normalized = Utils.capitalize(city.trim());
    let list = getRecent().filter(c => c.toLowerCase() !== normalized.toLowerCase());
    list.unshift(normalized);
    if (list.length > MAX_RECENT) list = list.slice(0, MAX_RECENT);
    _set(KEYS.RECENT, list);
    return list;
  }

  function clearRecent() {
    _remove(KEYS.RECENT);
    return [];
  }

  // ── Favorites ─────────────────────────────────────────────
  function getFavorites() {
    return _get(KEYS.FAVS, []);
  }

  function isFavorite(city) {
    const norm = city?.toLowerCase().trim();
    return getFavorites().some(c => c.toLowerCase() === norm);
  }

  function addFavorite(city) {
    if (!city) return null;
    const normalized = Utils.capitalize(city.trim());
    if (isFavorite(normalized)) return 'already';
    let list = getFavorites();
    if (list.length >= MAX_FAVS) return 'full';
    list.unshift(normalized);
    _set(KEYS.FAVS, list);
    return list;
  }

  function removeFavorite(city) {
    const norm = city?.toLowerCase().trim();
    const list = getFavorites().filter(c => c.toLowerCase() !== norm);
    _set(KEYS.FAVS, list);
    return list;
  }

  function clearFavorites() {
    _remove(KEYS.FAVS);
    return [];
  }

  // ─────────────────────────────────────────────────────────
  return {
    getTheme, setTheme,
    getUnit, setUnit,
    getLastCity, setLastCity,
    getRecent, addRecent, clearRecent,
    getFavorites, isFavorite, addFavorite, removeFavorite, clearFavorites,
    KEYS,
  };
})();
