/* ============================================================
   AGENT 2 — FRONTEND CORE DEVELOPER
   ui.js — DOM Rendering, Toast System, Skeleton Management
   ============================================================ */

'use strict';

const UI = (() => {
  // ─────────────────────────────────────────────────────────
  // TOAST NOTIFICATION SYSTEM
  // ─────────────────────────────────────────────────────────
  const TOAST_DURATION = 3500;

  function toast(message, type = 'info') {
    const container = Utils.qs('#toastContainer');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const el = Utils.createElement('div', {
      class: `toast toast--${type}`,
      role: 'alert',
    });
    el.innerHTML = `<span class="toast__icon" aria-hidden="true">${icons[type] || icons.info}</span>
                    <span>${message}</span>`;

    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('removing');
      el.addEventListener('animationend', () => el.remove());
    }, TOAST_DURATION);
  }

  // ─────────────────────────────────────────────────────────
  // SKELETON → CONTENT TRANSITIONS
  // ─────────────────────────────────────────────────────────
  function showSkeleton() {
    const mainCard = Utils.qs('#weatherMain');
    const details  = Utils.qs('#detailsContent');
    const forecast = Utils.qs('#forecastGrid');
    const stats    = Utils.qs('#statsGrid');

    if (mainCard) mainCard.innerHTML = `
      <div class="weather-main__bg"></div>
      <div class="skeleton skeleton--text" style="width:40%; margin-bottom:8px;"></div>
      <div class="skeleton skeleton--title" style="width:60%; margin-bottom:16px;"></div>
      <div class="skeleton" style="height:80px; width:55%; border-radius:12px; margin-bottom:12px;"></div>
      <div class="skeleton skeleton--text" style="width:45%;"></div>
    `;

    if (details) details.innerHTML = `
      <div class="skeleton skeleton--text" style="width:55%; margin-bottom:20px;"></div>
      ${Array(5).fill('<div class="skeleton skeleton--text" style="margin-top:10px;"></div>').join('')}
    `;

    if (forecast) forecast.innerHTML =
      Array(5).fill('<div class="forecast-card skeleton--card skeleton" aria-hidden="true"></div>').join('');

    if (stats) stats.innerHTML =
      Array(4).fill('<div class="stat-card skeleton--card skeleton" aria-hidden="true"></div>').join('');
  }

  // ─────────────────────────────────────────────────────────
  // MAIN WEATHER CARD
  // ─────────────────────────────────────────────────────────
  function renderWeatherMain(weather) {
    const el = Utils.qs('#weatherMain');
    if (!el) return;

    const windDir = Utils.getWindDirection(weather.windDeg);
    const timeStr = Utils.getLocalTime(weather.timezone);
    const pressLabel = Utils.getPressureLabel(weather.pressure);

    el.innerHTML = `
      <div class="weather-main__bg" aria-hidden="true" style="background: ${weather.gradient?.bg || ''}"></div>

      <div class="weather-main__location" aria-label="Location: ${weather.city}, ${weather.country}">
        <span class="weather-main__location-dot" aria-hidden="true"></span>
        ${weather.city}, ${weather.country}
        &nbsp;·&nbsp; ${timeStr}
      </div>

      <div style="display:flex; align-items:flex-end; justify-content:space-between;">
        <div>
          <div class="weather-main__temp" aria-label="Temperature: ${weather.temp}${weather.unitSymbol}">
            <span class="weather-main__temp-value">${weather.temp}</span>
            <span class="weather-main__temp-unit">${weather.unitSymbol}</span>
          </div>
          <p class="weather-main__desc">${Utils.capitalize(weather.description)}</p>
        </div>
        <div class="weather-main__icon" aria-label="${weather.description}" role="img">${weather.icon}</div>
      </div>

      <div class="weather-main__meta">
        <span class="weather-main__meta-item">
          <span aria-hidden="true">🌡</span>
          Feels ${weather.feelsLike}${weather.unitSymbol}
        </span>
        <span class="weather-main__meta-item">
          <span aria-hidden="true">💧</span>
          ${weather.humidity}% humidity
        </span>
        <span class="weather-main__meta-item">
          <span aria-hidden="true">💨</span>
          ${weather.windSpeed} ${weather.windUnit} ${windDir}
        </span>
        <span class="weather-main__meta-item">
          <span aria-hidden="true">🌡</span>
          ${pressLabel}
        </span>
      </div>
    `;

    Utils.animateIn(el, 'anim--fadeUp');
  }

  // ─────────────────────────────────────────────────────────
  // DETAILS CARD
  // ─────────────────────────────────────────────────────────
  function renderDetails(weather, aqi) {
    const el = Utils.qs('#detailsContent');
    if (!el) return;

    const sunrise = Utils.formatTime(weather.sunrise, weather.timezone);
    const sunset  = Utils.formatTime(weather.sunset, weather.timezone);
    const vis     = weather.visibility !== null ? `${weather.visibility} km` : 'N/A';
    const gust    = weather.windGust ? `${weather.windGust} ${weather.windUnit}` : 'N/A';
    const aqiHtml = aqi
      ? `<span style="color:${aqi.color}; font-weight:700;">${aqi.label}</span> (AQI ${aqi.index})`
      : 'N/A';

    const rows = [
      { icon: '🌅', label: 'Sunrise', value: sunrise },
      { icon: '🌇', label: 'Sunset', value: sunset },
      { icon: '👁', label: 'Visibility', value: vis },
      { icon: '💨', label: 'Wind Gust', value: gust },
      { icon: '☁️', label: 'Cloud Cover', value: `${weather.clouds}%` },
      { icon: '🔽', label: 'Pressure', value: `${weather.pressure} hPa` },
      { icon: '🏭', label: 'Air Quality', value: aqiHtml },
      { icon: '🌡', label: `High / Low`, value: `${weather.tempMax}${weather.unitSymbol} / ${weather.tempMin}${weather.unitSymbol}` },
    ];

    el.innerHTML = `
      <h3 style="font-family:var(--font-display); font-size:16px; font-weight:700; color:var(--text-primary); margin-bottom:4px;">
        Weather Details
      </h3>
      <p style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">Updated just now</p>
      ${rows.map(r => `
        <div class="details-card__row">
          <span class="details-card__key">
            <span aria-hidden="true">${r.icon}</span> ${r.label}
          </span>
          <span class="details-card__val">${r.value}</span>
        </div>
      `).join('')}
    `;

    Utils.animateIn(el, 'anim--fadeUp');
  }

  // ─────────────────────────────────────────────────────────
  // FORECAST GRID
  // ─────────────────────────────────────────────────────────
  function renderForecast(days) {
    const grid = Utils.qs('#forecastGrid');
    const badge = Utils.qs('#forecastCity');
    if (!grid) return;

    grid.innerHTML = days.map((day, i) => `
      <article
        class="forecast-card anim--scaleIn delay-${i + 1}"
        role="listitem"
        aria-label="${day.dayLabel}: ${day.description}, High ${day.tempHigh}${day.unitSymbol}, Low ${day.tempLow}${day.unitSymbol}"
        tabindex="0"
      >
        <div class="forecast-card__day">${day.dayLabel}</div>
        <div class="forecast-card__icon" aria-hidden="true">${day.icon}</div>
        <div class="forecast-card__temp-high">${day.tempHigh}${day.unitSymbol}</div>
        <div class="forecast-card__temp-low">${day.tempLow}${day.unitSymbol}</div>
        ${day.pop > 0 ? `<div style="font-size:11px; color:var(--clr-accent); margin-top:4px;">💧 ${day.pop}%</div>` : ''}
      </article>
    `).join('');
  }

  // ─────────────────────────────────────────────────────────
  // STATS GRID
  // ─────────────────────────────────────────────────────────
  function renderStats(weather, aqi) {
    const grid = Utils.qs('#statsGrid');
    if (!grid) return;

    const windDir = Utils.getWindDirection(weather.windDeg);

    const cards = [
      {
        icon: '💧',
        label: 'Humidity',
        value: weather.humidity,
        unit: '%',
        progress: weather.humidity,
      },
      {
        icon: '🌬',
        label: 'Wind Speed',
        value: weather.windSpeed,
        unit: weather.windUnit,
        progress: Math.min(weather.windSpeed * 4, 100),
        sub: windDir,
      },
      {
        icon: '📊',
        label: 'Pressure',
        value: weather.pressure,
        unit: 'hPa',
        progress: Utils.clamp(((weather.pressure - 970) / 80) * 100, 0, 100),
      },
      {
        icon: '👁',
        label: 'Visibility',
        value: weather.visibility ?? 'N/A',
        unit: weather.visibility !== null ? 'km' : '',
        progress: weather.visibility ? Math.min(weather.visibility * 10, 100) : 0,
      },
    ];

    grid.innerHTML = cards.map((c, i) => `
      <div class="stat-card anim--fadeUp delay-${i + 1}" role="listitem">
        <div class="stat-card__icon" aria-hidden="true">${c.icon}</div>
        <div class="stat-card__label">${c.label}</div>
        <div class="stat-card__value">
          ${c.value}<span class="stat-card__unit"> ${c.unit}</span>
        </div>
        ${c.sub ? `<div style="font-size:12px; color:var(--text-muted);">${c.sub}</div>` : ''}
        <div class="progress" role="progressbar" aria-valuenow="${c.progress}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress__fill" style="width:${c.progress}%"></div>
        </div>
      </div>
    `).join('');
  }

  // ─────────────────────────────────────────────────────────
  // FAVORITES & RECENT
  // ─────────────────────────────────────────────────────────
  function renderFavorites(cities, onSelect, onRemove) {
    const container = Utils.qs('#favoritesContainer');
    const empty     = Utils.qs('#favsEmpty');
    if (!container) return;

    if (!cities || cities.length === 0) {
      Utils.show(empty);
      // Remove old chips
      Utils.qsa('.fav-chip', container).forEach(c => c.remove());
      return;
    }

    Utils.hide(empty);
    container.innerHTML = '';

    cities.forEach(city => {
      const chip = Utils.createElement('div', {
        class: 'fav-chip anim--popIn',
        role: 'listitem',
        tabindex: '0',
        'aria-label': `Favorite: ${city}. Press Enter to load, Delete to remove.`,
      });
      chip.innerHTML = `⭐ ${city} <span class="fav-chip__remove" aria-hidden="true">✕</span>`;

      chip.addEventListener('click', (e) => {
        if (e.target.classList.contains('fav-chip__remove')) {
          onRemove(city);
        } else {
          onSelect(city);
        }
      });
      chip.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') onSelect(city);
        if (e.key === 'Delete' || e.key === 'Backspace') onRemove(city);
      });

      container.appendChild(chip);
    });
  }

  function renderRecent(cities, onSelect) {
    const container = Utils.qs('#recentContainer');
    const empty     = Utils.qs('#recentEmpty');
    if (!container) return;

    if (!cities || cities.length === 0) {
      Utils.show(empty);
      Utils.qsa('.fav-chip', container).forEach(c => c.remove());
      return;
    }

    Utils.hide(empty);
    container.innerHTML = '';

    cities.forEach(city => {
      const chip = Utils.createElement('div', {
        class: 'fav-chip anim--fadeIn',
        role: 'listitem',
        tabindex: '0',
        'aria-label': `Recent search: ${city}`,
      });
      chip.innerHTML = `🕒 ${city}`;
      chip.addEventListener('click', () => onSelect(city));
      chip.addEventListener('keydown', e => { if (e.key === 'Enter') onSelect(city); });
      container.appendChild(chip);
    });
  }

  // ─────────────────────────────────────────────────────────
  // SEARCH DROPDOWN (recent suggestions)
  // ─────────────────────────────────────────────────────────
  function showDropdown(items, onSelect) {
    const dropdown = Utils.qs('#searchDropdown');
    if (!dropdown || !items.length) { hideDropdown(); return; }

    dropdown.innerHTML = items.slice(0, 5).map(city => `
      <div class="search-dropdown__item" role="option" tabindex="0">
        🕒 ${city}
      </div>
    `).join('');

    dropdown.querySelectorAll('.search-dropdown__item').forEach((item, i) => {
      item.addEventListener('click', () => {
        onSelect(items[i]);
        hideDropdown();
      });
    });

    dropdown.classList.add('visible');
  }

  function hideDropdown() {
    const dropdown = Utils.qs('#searchDropdown');
    if (dropdown) dropdown.classList.remove('visible');
  }

  // ─────────────────────────────────────────────────────────
  // ERROR BANNER
  // ─────────────────────────────────────────────────────────
  function showError(message) {
    const banner = Utils.qs('#errorBanner');
    const msg    = Utils.qs('#errorMessage');
    if (!banner) return;
    Utils.setText(msg, message);
    banner.classList.add('visible');
    setTimeout(() => banner.classList.remove('visible'), 5000);
  }

  function hideError() {
    const banner = Utils.qs('#errorBanner');
    if (banner) banner.classList.remove('visible');
  }

  // ─────────────────────────────────────────────────────────
  // LOADER
  // ─────────────────────────────────────────────────────────
  function hideLoader() {
    const overlay = Utils.qs('#loaderOverlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function showLoader() {
    const overlay = Utils.qs('#loaderOverlay');
    if (overlay) overlay.classList.remove('hidden');
  }

  // ─────────────────────────────────────────────────────────
  // FAV BUTTON
  // ─────────────────────────────────────────────────────────
  function updateFavButton(isFav) {
    const btn     = Utils.qs('#addFavoriteBtn');
    const wrapper = Utils.qs('#favBtnWrapper');
    if (!btn || !wrapper) return;
    wrapper.style.display = 'block';
    btn.textContent = isFav ? '✅ In Favorites' : '⭐ Add to Favorites';
    btn.disabled = isFav;
    btn.style.opacity = isFav ? '0.6' : '1';
  }

  // ─────────────────────────────────────────────────────────
  // FORECAST CITY BADGE
  // ─────────────────────────────────────────────────────────
  function setForecastBadge(city) {
    Utils.setText(Utils.qs('#forecastCity'), city);
  }

  // ─────────────────────────────────────────────────────────
  // HOURLY FORECAST
  // ─────────────────────────────────────────────────────────
  function renderHourly(hourlyData) {
    const el = Utils.qs('#hourlyGrid');
    if (!el) return;

    if (!hourlyData || hourlyData.length === 0) {
      el.innerHTML = '<p style="color:var(--text-muted); padding:1rem;">Hourly data unavailable.</p>';
      return;
    }

    el.innerHTML = hourlyData.map((hour, i) => `
      <div class="hourly-card anim--fadeUp" style="animation-delay: ${i * 0.05}s">
        <div class="hourly-card__time">${hour.time}</div>
        <img src="${hour.iconUrl}" alt="${hour.description}" class="hourly-card__icon" />
        <div class="hourly-card__temp">${hour.temp}${hour.unitSymbol}</div>
      </div>
    `).join('');
  }

  // ─────────────────────────────────────────────────────────
  // ADVISORIES
  // ─────────────────────────────────────────────────────────
  function renderAdvisory(advisories) {
    const el = Utils.qs('#advisoryContainer');
    if (!el) return;

    if (!advisories || advisories.length === 0) {
      el.style.display = 'none';
      return;
    }

    // Only show the most critical advisory or a summary
    const advisory = advisories[0]; 
    el.style.display = 'flex';
    el.className = `advisory-banner advisory-banner--${advisory.severity}`;
    el.innerHTML = `
      <span aria-hidden="true" style="font-size: 1.2rem;">${advisory.icon}</span>
      <span>${advisory.text}</span>
    `;
  }

  // ─────────────────────────────────────────────────────────
  return {
    toast,
    showSkeleton,
    renderWeatherMain,
    renderDetails,
    renderForecast,
    renderStats,
    renderFavorites,
    renderRecent,
    showDropdown,
    hideDropdown,
    showError,
    hideError,
    showLoader,
    hideLoader,
    updateFavButton,
    setForecastBadge,
    renderHourly,
    renderAdvisory,
  };
})();
