/* ============================================================
   AGENT 3 — API & DATA ENGINEER
   weatherService.js — Data Transformation & Business Logic
   ============================================================ */

'use strict';

const WeatherService = (() => {
  // ─────────────────────────────────────────────────────────
  // WEATHER CODE → EMOJI MAPPING
  // ─────────────────────────────────────────────────────────
  const WEATHER_ICONS = {
    // Thunderstorm
    200: '⛈️', 201: '⛈️', 202: '⛈️',
    210: '🌩️', 211: '🌩️', 212: '🌩️',
    221: '🌩️', 230: '⛈️', 231: '⛈️', 232: '⛈️',
    // Drizzle
    300: '🌦️', 301: '🌦️', 302: '🌧️',
    310: '🌦️', 311: '🌧️', 312: '🌧️',
    313: '🌦️', 314: '🌧️', 321: '🌦️',
    // Rain
    500: '🌧️', 501: '🌧️', 502: '🌧️', 503: '🌧️', 504: '🌧️',
    511: '🌨️',
    520: '🌦️', 521: '🌦️', 522: '🌧️', 531: '🌦️',
    // Snow
    600: '❄️', 601: '🌨️', 602: '❄️',
    611: '🌨️', 612: '🌨️', 613: '🌨️',
    615: '🌨️', 616: '🌨️',
    620: '🌨️', 621: '🌨️', 622: '❄️',
    // Atmosphere
    701: '🌫️', 711: '🌫️', 721: '🌫️', 731: '🌪️',
    741: '🌫️', 751: '🌫️', 761: '🌫️', 762: '🌋',
    771: '💨', 781: '🌪️',
    // Clear
    800: '☀️',
    // Clouds
    801: '🌤️', 802: '⛅', 803: '🌥️', 804: '☁️',
  };

  // Weather condition to CSS gradient mapping
  const WEATHER_GRADIENTS = {
    'Clear':        { bg: 'linear-gradient(135deg, #1a2a6c 0%, #b21f1f 50%, #fdbb2d 100%)', particle: '#fdbb2d' },
    'Clouds':       { bg: 'linear-gradient(135deg, #2c3e50 0%, #bdc3c7 100%)', particle: '#bdc3c7' },
    'Rain':         { bg: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)', particle: '#4fc3f7' },
    'Drizzle':      { bg: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)', particle: '#87ceeb' },
    'Thunderstorm': { bg: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)', particle: '#7c83fd' },
    'Snow':         { bg: 'linear-gradient(135deg, #e6dada 0%, #274046 100%)', particle: '#ffffff' },
    'Mist':         { bg: 'linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)', particle: '#b0bec5' },
    'Fog':          { bg: 'linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)', particle: '#b0bec5' },
    'Haze':         { bg: 'linear-gradient(135deg, #3e5151 0%, #decba4 100%)', particle: '#decba4' },
    'Smoke':        { bg: 'linear-gradient(135deg, #1c1c1c 0%, #434343 100%)', particle: '#9e9e9e' },
    'Dust':         { bg: 'linear-gradient(135deg, #c9d6ff 0%, #e2e2e2 100%)', particle: '#d7ccc8' },
    'default':      { bg: 'linear-gradient(135deg, #0a0f1e 0%, #112255 100%)', particle: '#4fc3f7' },
  };

  const AQI_LABELS = ['—', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  const AQI_COLORS = ['—', '#56efb2', '#4fc3f7', '#ffb347', '#ff8c69', '#ff6b6b'];
  const AQI_DESCRIPTIONS = [
    '—',
    'Air quality is excellent. Perfect for outdoor activities.',
    'Air quality is acceptable. Sensitive individuals should limit prolonged outdoor exertion.',
    'Members of sensitive groups may experience health effects.',
    'Everyone may begin to experience health effects.',
    'Health alert: everyone may experience serious health effects.'
  ];

  // ─────────────────────────────────────────────────────────
  // TRANSFORMERS
  // ─────────────────────────────────────────────────────────

  /**
   * Transform raw OpenWeather current-weather response
   * into a clean, app-ready object.
   */
  function transformCurrent(raw, unit = 'metric') {
    if (!raw || !raw.main) throw new Error('Invalid weather data received.');

    const weatherId = raw.weather[0]?.id;
    const icon = WEATHER_ICONS[weatherId] || '🌡️';
    const isFahr = unit === 'imperial';
    const mainCondition = raw.weather[0]?.main || '';
    const gradient = WEATHER_GRADIENTS[mainCondition] || WEATHER_GRADIENTS['default'];

    return {
      city:          raw.name,
      country:       raw.sys?.country || '',
      lat:           raw.coord?.lat,
      lon:           raw.coord?.lon,
      temp:          _convertTemp(raw.main.temp, unit),
      feelsLike:     _convertTemp(raw.main.feels_like, unit),
      tempMin:       _convertTemp(raw.main.temp_min, unit),
      tempMax:       _convertTemp(raw.main.temp_max, unit),
      humidity:      raw.main.humidity,
      pressure:      raw.main.pressure,
      seaLevel:      raw.main.sea_level || null,
      groundLevel:   raw.main.grnd_level || null,
      visibility:    raw.visibility ? Math.round(raw.visibility / 1000 * 10) / 10 : null,
      windSpeed:     raw.wind?.speed ? (isFahr ? _msToMph(raw.wind.speed) : raw.wind.speed) : 0,
      windDeg:       raw.wind?.deg || 0,
      windGust:      raw.wind?.gust ? (isFahr ? _msToMph(raw.wind.gust) : raw.wind.gust) : null,
      clouds:        raw.clouds?.all || 0,
      description:   raw.weather[0]?.description || '',
      mainCondition,
      icon,
      iconUrl:       `https://openweathermap.org/img/wn/${raw.weather[0]?.icon || '01d'}@4x.png`,
      weatherId,
      sunrise:       raw.sys?.sunrise,
      sunset:        raw.sys?.sunset,
      timezone:      raw.timezone,
      dt:            raw.dt,
      unit,
      unitSymbol:    isFahr ? '°F' : '°C',
      windUnit:      isFahr ? 'mph' : 'm/s',
      gradient,
      rain1h:        raw.rain?.['1h'] || 0,
      rain3h:        raw.rain?.['3h'] || 0,
      snow1h:        raw.snow?.['1h'] || 0,
      snow3h:        raw.snow?.['3h'] || 0,
      dewPoint:      _calcDewPoint(raw.main.temp, raw.main.humidity),
      heatIndex:     _calcHeatIndex(raw.main.temp, raw.main.humidity),
      isDay:         raw.dt > raw.sys?.sunrise && raw.dt < raw.sys?.sunset,
    };
  }

  /**
   * Transform raw 5-day forecast (3h intervals) into
   * one entry per day (using noon entry when available).
   */
  function transformForecast(raw, unit = 'metric') {
    if (!raw?.list?.length) throw new Error('Invalid forecast data received.');

    const byDay = {};
    raw.list.forEach(item => {
      const date   = new Date(item.dt * 1000);
      const dayKey = date.toISOString().split('T')[0];

      if (!byDay[dayKey]) byDay[dayKey] = [];
      byDay[dayKey].push(item);
    });

    return Object.entries(byDay)
      .slice(0, 5)
      .map(([dateStr, items]) => {
        // Prefer noon entry for representative data
        const noon = items.find(i => {
          const h = new Date(i.dt * 1000).getHours();
          return h >= 11 && h <= 14;
        }) || items[Math.floor(items.length / 2)];

        const temps = items.map(i => i.main.temp);
        const icon  = WEATHER_ICONS[noon.weather[0]?.id] || '🌡️';

        return {
          date:        dateStr,
          dayLabel:    _getDayLabel(dateStr),
          icon,
          iconUrl:     `https://openweathermap.org/img/wn/${noon.weather[0]?.icon || '01d'}@2x.png`,
          description: noon.weather[0]?.description || '',
          weatherId:   noon.weather[0]?.id,
          tempHigh:    _convertTemp(Math.max(...temps), unit),
          tempLow:     _convertTemp(Math.min(...temps), unit),
          tempAvg:     _convertTemp(temps.reduce((a, b) => a + b, 0) / temps.length, unit),
          humidity:    noon.main.humidity,
          windSpeed:   noon.wind?.speed || 0,
          clouds:      noon.clouds?.all || 0,
          pop:         Math.round((noon.pop || 0) * 100),
          unitSymbol:  unit === 'imperial' ? '°F' : '°C',
          rain:        items.reduce((sum, i) => sum + (i.rain?.['3h'] || 0), 0).toFixed(1),
        };
      });
  }

  /**
   * Transform raw 5-day forecast into hourly intervals (next 24h)
   */
  function transformHourly(raw, unit = 'metric') {
    if (!raw?.list?.length) return [];

    const isFahr = unit === 'imperial';
    return raw.list.slice(0, 8).map(item => {
      const date = new Date(item.dt * 1000);
      const icon = WEATHER_ICONS[item.weather[0]?.id] || '🌡️';
      return {
        dt:          item.dt,
        time:        date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
        hour:        date.getHours(),
        temp:        _convertTemp(item.main.temp, unit),
        feelsLike:   _convertTemp(item.main.feels_like, unit),
        humidity:    item.main.humidity,
        windSpeed:   item.wind?.speed ? (isFahr ? _msToMph(item.wind.speed) : item.wind.speed) : 0,
        windDeg:     item.wind?.deg || 0,
        description: item.weather[0]?.description || '',
        icon,
        iconUrl:     `https://openweathermap.org/img/wn/${item.weather[0]?.icon || '01d'}@2x.png`,
        pop:         Math.round((item.pop || 0) * 100),
        clouds:      item.clouds?.all || 0,
        unitSymbol:  isFahr ? '°F' : '°C',
      };
    });
  }

  /**
   * Transform Air Quality Index response
   */
  function transformAQI(raw) {
    if (!raw?.list?.length) return null;
    const { main, components } = raw.list[0];
    const idx = main.aqi;
    return {
      index:       idx,
      label:       AQI_LABELS[idx] || '—',
      color:       AQI_COLORS[idx] || '#fff',
      description: AQI_DESCRIPTIONS[idx] || '',
      pm2_5:       components.pm2_5?.toFixed(1),
      pm10:        components.pm10?.toFixed(1),
      o3:          components.o3?.toFixed(1),
      no2:         components.no2?.toFixed(1),
      so2:         components.so2?.toFixed(1),
      co:          components.co?.toFixed(1),
      nh3:         components.nh3?.toFixed(1),
    };
  }

  // ─────────────────────────────────────────────────────────
  // HIGH-LEVEL SERVICE METHODS
  // ─────────────────────────────────────────────────────────

  /**
   * Fetch + transform current weather by city
   */
  async function getWeatherByCity(city, unit = 'metric') {
    const raw = await API.getCurrentWeatherByCity(city);
    return transformCurrent(raw, unit);
  }

  /**
   * Fetch + transform current weather by coords
   */
  async function getWeatherByCoords(lat, lon, unit = 'metric') {
    const raw = await API.getCurrentWeatherByCoords(lat, lon);
    return transformCurrent(raw, unit);
  }

  /**
   * Fetch + transform 5-day forecast by city
   */
  async function getForecastByCity(city, unit = 'metric') {
    const raw = await API.getForecastByCity(city);
    return transformForecast(raw, unit);
  }

  /**
   * Fetch + transform 5-day forecast by coords
   */
  async function getForecastByCoords(lat, lon, unit = 'metric') {
    const raw = await API.getForecastByCoords(lat, lon);
    return transformForecast(raw, unit);
  }

  /**
   * Fetch + transform hourly forecast (next 24h) by city
   */
  async function getHourlyByCity(city, unit = 'metric') {
    const raw = await API.getForecastByCity(city);
    return transformHourly(raw, unit);
  }

  /**
   * Fetch + transform hourly by coords
   */
  async function getHourlyByCoords(lat, lon, unit = 'metric') {
    const raw = await API.getForecastByCoords(lat, lon);
    return transformHourly(raw, unit);
  }

  /**
   * Load full weather package (current + forecast + hourly + AQI) in parallel
   */
  async function loadWeatherPackage(city, unit = 'metric') {
    // Fetch forecast once (used for both daily and hourly)
    const [currentData, forecastRaw] = await Promise.all([
      API.getCurrentWeatherByCity(city),
      API.getForecastByCity(city),
    ]);

    const current  = transformCurrent(currentData, unit);
    const forecast = transformForecast(forecastRaw, unit);
    const hourly   = transformHourly(forecastRaw, unit);

    // AQI optional (non-critical)
    let aqi = null;
    try {
      const rawAQI = await API.getAirQuality(current.lat, current.lon);
      aqi = transformAQI(rawAQI);
    } catch (_) { /* AQI is bonus data — ignore failure */ }

    return { current, forecast, hourly, aqi };
  }

  /**
   * Load full weather package by coordinates
   */
  async function loadWeatherPackageByCoords(lat, lon, unit = 'metric') {
    const [currentData, forecastRaw] = await Promise.all([
      API.getCurrentWeatherByCoords(lat, lon),
      API.getForecastByCoords(lat, lon),
    ]);

    const current  = transformCurrent(currentData, unit);
    const forecast = transformForecast(forecastRaw, unit);
    const hourly   = transformHourly(forecastRaw, unit);

    let aqi = null;
    try {
      const rawAQI = await API.getAirQuality(lat, lon);
      aqi = transformAQI(rawAQI);
    } catch (_) { /* non-critical */ }

    return { current, forecast, hourly, aqi };
  }

  /**
   * Get weather for multiple cities (for favorites preview)
   */
  async function getBatchWeatherSummary(cities, unit = 'metric') {
    const promises = cities.map(city =>
      API.getCurrentWeatherByCity(city).catch(err => ({
        error: true, city, message: err.message
      }))
    );
    const results = await Promise.all(promises);
    return results.map(raw => {
      if (raw.error) return raw;
      try {
        return transformCurrent(raw, unit);
      } catch (err) {
        return { error: true, city: raw.name, message: err.message };
      }
    });
  }

  // ─────────────────────────────────────────────────────────
  // DERIVED ANALYTICS
  // ─────────────────────────────────────────────────────────

  /**
   * Generate weather advisory based on conditions
   */
  function getWeatherAdvisory(current, aqi) {
    const advisories = [];

    // Temperature advisories
    const tempC = current.unit === 'imperial'
      ? (current.temp - 32) * 5 / 9
      : current.temp;

    if (tempC >= 35) advisories.push({ icon: '🔥', text: 'Extreme heat warning. Stay hydrated and avoid prolonged sun exposure.', severity: 'danger' });
    else if (tempC >= 30) advisories.push({ icon: '☀️', text: 'Hot conditions. Wear sunscreen and drink plenty of water.', severity: 'warning' });
    else if (tempC <= -10) advisories.push({ icon: '🥶', text: 'Extreme cold warning. Limit outdoor exposure and dress in layers.', severity: 'danger' });
    else if (tempC <= 0) advisories.push({ icon: '❄️', text: 'Freezing temperatures. Watch for ice on roads and sidewalks.', severity: 'warning' });

    // Wind advisories
    if (current.windSpeed > 20) advisories.push({ icon: '🌪️', text: 'Strong winds detected. Secure loose outdoor objects.', severity: 'warning' });
    else if (current.windSpeed > 10) advisories.push({ icon: '💨', text: 'Moderate winds. Be cautious if cycling or walking.', severity: 'info' });

    // Visibility
    if (current.visibility !== null && current.visibility < 1) {
      advisories.push({ icon: '🌫️', text: 'Very low visibility. Drive carefully with headlights on.', severity: 'danger' });
    } else if (current.visibility !== null && current.visibility < 5) {
      advisories.push({ icon: '🌫️', text: 'Reduced visibility. Exercise caution while driving.', severity: 'warning' });
    }

    // Humidity
    if (current.humidity > 85) advisories.push({ icon: '💧', text: 'Very high humidity. May feel uncomfortable outdoors.', severity: 'info' });

    // Rain / Snow
    if (current.rain1h > 5) advisories.push({ icon: '🌧️', text: 'Heavy rainfall detected. Carry an umbrella and watch for flooding.', severity: 'warning' });
    if (current.snow1h > 0) advisories.push({ icon: '🌨️', text: 'Snowfall detected. Roads may be slippery.', severity: 'warning' });

    // Air Quality
    if (aqi && aqi.index >= 4) advisories.push({ icon: '🏭', text: `Poor air quality (${aqi.label}). Limit outdoor activities.`, severity: 'danger' });
    else if (aqi && aqi.index === 3) advisories.push({ icon: '🏭', text: `Moderate air quality. Sensitive individuals should take precautions.`, severity: 'warning' });

    // UV conditions (estimated from clear sky + time)
    if (current.mainCondition === 'Clear' && current.isDay) {
      advisories.push({ icon: '🕶️', text: 'Clear skies — UV may be high. Wear sunscreen if outdoors for extended periods.', severity: 'info' });
    }

    // Good weather note
    if (advisories.length === 0) {
      advisories.push({ icon: '✅', text: 'Weather conditions are favorable. Enjoy your day!', severity: 'success' });
    }

    return advisories;
  }

  /**
   * Get comfort index (0–100)
   */
  function getComfortIndex(current) {
    let score = 100;

    // Temperature penalty
    const tempC = current.unit === 'imperial' ? (current.temp - 32) * 5 / 9 : current.temp;
    if (tempC < 10 || tempC > 30) score -= 20;
    else if (tempC < 15 || tempC > 28) score -= 10;

    // Humidity penalty
    if (current.humidity > 80) score -= 15;
    else if (current.humidity > 60) score -= 5;
    if (current.humidity < 20) score -= 10;

    // Wind penalty
    if (current.windSpeed > 15) score -= 15;
    else if (current.windSpeed > 8) score -= 5;

    // Rain/snow penalty
    if (current.rain1h > 0) score -= 15;
    if (current.snow1h > 0) score -= 10;

    // Visibility penalty
    if (current.visibility !== null && current.visibility < 2) score -= 10;

    return Math.max(0, Math.min(100, score));
  }

  // ─────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────────────────

  function _convertTemp(celsius, unit) {
    if (unit === 'imperial') return Math.round(celsius * 9 / 5 + 32);
    return Math.round(celsius);
  }

  function _msToMph(ms) {
    return Math.round(ms * 2.237 * 10) / 10;
  }

  function _getDayLabel(dateStr) {
    const d   = new Date(dateStr + 'T12:00:00');
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diff = Math.round((d - now) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function _calcDewPoint(tempC, humidity) {
    // Magnus formula approximation
    const a = 17.27, b = 237.7;
    const gamma = (a * tempC) / (b + tempC) + Math.log(humidity / 100);
    return Math.round((b * gamma) / (a - gamma));
  }

  function _calcHeatIndex(tempC, humidity) {
    // Simplified Steadman formula
    if (tempC < 27 || humidity < 40) return Math.round(tempC);
    const hi = -8.784 + 1.611 * tempC + 2.338 * humidity
             - 0.1461 * tempC * humidity - 0.01230 * tempC * tempC
             - 0.01642 * humidity * humidity
             + 0.002211 * tempC * tempC * humidity
             + 0.000725 * tempC * humidity * humidity
             - 0.000003582 * tempC * tempC * humidity * humidity;
    return Math.round(hi);
  }

  // ─────────────────────────────────────────────────────────
  return {
    getWeatherByCity,
    getWeatherByCoords,
    getForecastByCity,
    getForecastByCoords,
    getHourlyByCity,
    getHourlyByCoords,
    loadWeatherPackage,
    loadWeatherPackageByCoords,
    getBatchWeatherSummary,
    getWeatherAdvisory,
    getComfortIndex,
    transformCurrent,
    transformForecast,
    transformHourly,
    transformAQI,
    WEATHER_GRADIENTS,
  };
})();
