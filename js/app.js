/* ============================================================
   AGENT 2 — FRONTEND CORE DEVELOPER (Orchestration)
   AGENT 4 — PERFORMANCE, QA & DEPLOYMENT (Optimizations)
   app.js — Main Application Controller
   ============================================================ */

'use strict';

const App = (() => {
  // ─────────────────────────────────────────────────────────
  // STATE
  // ─────────────────────────────────────────────────────────
  const state = {
    currentCity:    null,
    currentWeather: null,
    currentUnit:    'metric',
    isLoading:      false,
    lastFetchTime:  null,
  };

  const REFRESH_INTERVAL = 10 * 60 * 1000; // 10 minutes

  // ─────────────────────────────────────────────────────────
  // INITIALISATION
  // ─────────────────────────────────────────────────────────
  async function init() {
    // Check API key
    if (!API.isConfigured()) {
      UI.hideLoader();
      UI.toast('⚠️ Please add your OpenWeather API key in js/api.js', 'warning');
      UI.showError('API key not configured. Open js/api.js and add your key.');
      _renderEmptyState();
      _setupEventListeners();
      _setupUI();
      return;
    }

    _setupUI();
    _setupEventListeners();
    _setupScrollBehavior();
    _setupAutoRefresh();

    // Load last city or default
    const lastCity = Storage.getLastCity();
    const startCity = lastCity || 'London';

    try {
      await loadWeather(startCity);
    } catch (err) {
      console.warn('Init load failed:', err.message);
      UI.showError(err.message);
    } finally {
      UI.hideLoader();
    }
  }

  // ─────────────────────────────────────────────────────────
  // SETUP
  // ─────────────────────────────────────────────────────────
  function _setupUI() {
    Theme.init();

    // Date & Greeting
    const dateEl = Utils.qs('#currentDate');
    if (dateEl) dateEl.textContent = Utils.formatDate();

    const greeting = Utils.qs('#greetingText');
    if (greeting) greeting.textContent = Utils.getGreeting();

    // Unit toggle state
    const savedUnit = Storage.getUnit();
    state.currentUnit = savedUnit;
    _applyUnitUI(savedUnit);

    // Initial renders
    _renderFavorites();
    _renderRecent();
  }

  function _setupEventListeners() {
    // ── Search ──
    const searchInput = Utils.qs('#searchInput');
    const searchBtn   = Utils.qs('#searchBtn');

    if (searchBtn) {
      searchBtn.addEventListener('click', _handleSearch);
    }

    if (searchInput) {
      // Enter key
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') _handleSearch();
        if (e.key === 'Escape') UI.hideDropdown();
      });

      // Debounced input → show recent dropdown
      searchInput.addEventListener('input', Utils.debounce((e) => {
        const val = e.target.value.trim();
        if (val.length >= 1) {
          const matches = Storage.getRecent().filter(c =>
            c.toLowerCase().startsWith(val.toLowerCase())
          );
          if (matches.length) {
            UI.showDropdown(matches, (city) => {
              searchInput.value = city;
              loadWeather(city);
            });
          } else {
            UI.hideDropdown();
          }
        } else {
          // Show all recent
          const recent = Storage.getRecent();
          if (recent.length) {
            UI.showDropdown(recent, (city) => {
              searchInput.value = city;
              loadWeather(city);
            });
          } else {
            UI.hideDropdown();
          }
        }
      }, 250));

      searchInput.addEventListener('focus', () => {
        const recent = Storage.getRecent();
        if (recent.length && !searchInput.value) {
          UI.showDropdown(recent, (city) => {
            searchInput.value = city;
            loadWeather(city);
          });
        }
      });
    }

    // Click outside closes dropdown
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-bar')) UI.hideDropdown();
    });

    // ── Geo Button ──
    const geoBtn = Utils.qs('#geoBtn');
    if (geoBtn) {
      geoBtn.addEventListener('click', _handleGeoDetect);
    }

    // ── Theme Toggle ──
    // (handled by theme.js — no extra setup needed)

    // ── Unit Toggle ──
    Utils.qs('#unitCelsius')?.addEventListener('click', () => _setUnit('metric'));
    Utils.qs('#unitFahrenheit')?.addEventListener('click', () => _setUnit('imperial'));

    // ── Favorites ──
    Utils.qs('#addFavoriteBtn')?.addEventListener('click', _handleAddFavorite);
    Utils.qs('#clearFavsBtn')?.addEventListener('click', () => {
      Storage.clearFavorites();
      _renderFavorites();
      UI.toast('Favorites cleared.', 'info');
    });

    // ── Recent ──
    Utils.qs('#clearRecentBtn')?.addEventListener('click', () => {
      Storage.clearRecent();
      _renderRecent();
      UI.toast('Recent searches cleared.', 'info');
    });

    // ── Nav scroll links ──
    Utils.qsa('[data-scroll]').forEach(link => {
      link.addEventListener('click', () => {
        const target = document.getElementById(link.dataset.scroll);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function _setupScrollBehavior() {
    const nav = Utils.qs('#navbar');
    if (!nav) return;
    window.addEventListener('scroll', Utils.throttle(() => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }, 100));
  }

  function _setupAutoRefresh() {
    setInterval(() => {
      if (state.currentCity && !state.isLoading) {
        loadWeather(state.currentCity, { silent: true });
      }
    }, REFRESH_INTERVAL);
  }

  // ─────────────────────────────────────────────────────────
  // WEATHER LOADING
  // ─────────────────────────────────────────────────────────

  /**
   * Main load function — fetches and renders weather data for city.
   * @param {string} city
   * @param {{ silent?: boolean }} opts
   */
  async function loadWeather(city, opts = {}) {
    if (!city || !Utils.isValidCity(city)) {
      UI.showError('Please enter a valid city name.');
      return;
    }
    if (state.isLoading) return;

    state.isLoading = true;
    UI.hideError();

    if (!opts.silent) UI.showSkeleton();

    try {
      // Clear API cache for fresh data on manual search
      if (!opts.silent) API.clearCache();

      const { current, forecast, hourly, aqi } = await WeatherService.loadWeatherPackage(city, state.currentUnit);

      // Update state
      state.currentCity    = current.city;
      state.currentWeather = current;
      state.lastFetchTime  = Date.now();

      // Save to storage
      Storage.setLastCity(current.city);
      Storage.addRecent(current.city);

      // Render all sections
      const advisories = WeatherService.getWeatherAdvisory(current, aqi);
      if (typeof UI.renderAdvisory === 'function') UI.renderAdvisory(advisories);
      UI.renderWeatherMain(current);
      UI.renderDetails(current, aqi);
      if (typeof UI.renderHourly === 'function') UI.renderHourly(hourly);
      UI.renderForecast(forecast);
      UI.renderStats(current, aqi);
      UI.setForecastBadge(current.city);
      UI.updateFavButton(Storage.isFavorite(current.city));

      _renderRecent();

      if (!opts.silent) UI.toast(`Weather loaded for ${current.city} ✓`, 'success');

    } catch (err) {
      console.error('[App] Load error:', err);
      if (!opts.silent) {
        UI.showError(err.message || 'Failed to load weather data.');
        UI.toast(err.message || 'Something went wrong.', 'error');
      }
    } finally {
      state.isLoading = false;
      UI.hideLoader();
    }
  }

  // ─────────────────────────────────────────────────────────
  // EVENT HANDLERS
  // ─────────────────────────────────────────────────────────
  function _handleSearch() {
    const input = Utils.qs('#searchInput');
    const query = input?.value?.trim();
    if (!query) { UI.showError('Please enter a city name.'); return; }
    UI.hideDropdown();
    loadWeather(query);
    if (input) input.value = '';
  }

  async function _handleGeoDetect() {
    const btn = Utils.qs('#geoBtn');
    if (!btn) return;

    const orig = btn.innerHTML;
    btn.innerHTML = '⏳ Detecting…';
    btn.disabled  = true;

    try {
      const { lat, lon, city } = await GeoLocation.detectLocation();

      if (city) {
        loadWeather(city);
      } else {
        // Fall back to coord-based load
        state.isLoading = true;
        UI.showSkeleton();
        const { current, forecast, hourly, aqi } = await WeatherService.loadWeatherPackageByCoords(lat, lon, state.currentUnit);
        state.currentCity    = current.city;
        state.currentWeather = current;
        Storage.setLastCity(current.city);
        Storage.addRecent(current.city);
        const advisories = WeatherService.getWeatherAdvisory(current, aqi);
        if (typeof UI.renderAdvisory === 'function') UI.renderAdvisory(advisories);
        UI.renderWeatherMain(current);
        UI.renderDetails(current, aqi);
        if (typeof UI.renderHourly === 'function') UI.renderHourly(hourly);
        UI.renderForecast(forecast);
        UI.renderStats(current, aqi);
        UI.setForecastBadge(current.city);
        UI.updateFavButton(Storage.isFavorite(current.city));
        _renderRecent();
        UI.toast(`Location detected: ${current.city}`, 'success');
      }
    } catch (err) {
      UI.showError(err.message);
      UI.toast(err.message, 'error');
    } finally {
      state.isLoading = false;
      btn.innerHTML = orig;
      btn.disabled  = false;
    }
  }

  function _handleAddFavorite() {
    if (!state.currentCity) return;
    const result = Storage.addFavorite(state.currentCity);
    if (result === 'already') {
      UI.toast(`${state.currentCity} is already in favorites.`, 'info');
    } else if (result === 'full') {
      UI.toast('Favorites list is full (max 12).', 'warning');
    } else if (Array.isArray(result)) {
      UI.updateFavButton(true);
      _renderFavorites();
      UI.toast(`${state.currentCity} added to favorites! ⭐`, 'success');
    }
  }

  function _setUnit(unit) {
    if (state.currentUnit === unit) return;
    state.currentUnit = unit;
    Storage.setUnit(unit);
    _applyUnitUI(unit);

    // Reload current city with new unit
    if (state.currentCity) {
      API.clearCache();
      loadWeather(state.currentCity, { silent: false });
    }
  }

  function _applyUnitUI(unit) {
    const cBtn = Utils.qs('#unitCelsius');
    const fBtn = Utils.qs('#unitFahrenheit');
    if (!cBtn || !fBtn) return;
    if (unit === 'metric') {
      cBtn.classList.add('active'); cBtn.setAttribute('aria-pressed', 'true');
      fBtn.classList.remove('active'); fBtn.setAttribute('aria-pressed', 'false');
    } else {
      fBtn.classList.add('active'); fBtn.setAttribute('aria-pressed', 'true');
      cBtn.classList.remove('active'); cBtn.setAttribute('aria-pressed', 'false');
    }
  }

  // ─────────────────────────────────────────────────────────
  // RENDER HELPERS
  // ─────────────────────────────────────────────────────────
  function _renderFavorites() {
    const favs = Storage.getFavorites();
    UI.renderFavorites(
      favs,
      (city) => loadWeather(city),       // select
      (city) => {                         // remove
        Storage.removeFavorite(city);
        _renderFavorites();
        if (state.currentCity?.toLowerCase() === city.toLowerCase()) {
          UI.updateFavButton(false);
        }
        UI.toast(`${city} removed from favorites.`, 'info');
      }
    );
  }

  function _renderRecent() {
    UI.renderRecent(Storage.getRecent(), (city) => loadWeather(city));
  }

  function _renderEmptyState() {
    const main = Utils.qs('#weatherMain');
    if (main) main.innerHTML = `
      <div class="empty-state">
        <span class="empty-state__icon">🌤</span>
        <p class="empty-state__title">No API key configured</p>
        <p style="font-size:13px; color:var(--text-muted);">Edit <code>js/api.js</code> and add your OpenWeather API key.</p>
      </div>
    `;
  }

  // ─────────────────────────────────────────────────────────
  return { init, loadWeather };
})();

// ── Bootstrap ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => App.init());
