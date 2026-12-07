/* Weather fetch + unit conversion for the predictions form.
   Pulls live current conditions from Open-Meteo (free, keyless, CORS-open),
   geocoded from the home team's city. Values are a prefill — the user can
   still edit them by hand. This is a convenience feed, not a forecast. */
(function (window) {
  'use strict';

  var GEO_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
  var FF_BASE = 'https://api.open-meteo.com/v1/forecast';

  /* ---- pure conversions (Open-Meteo units -> form units) ---- */
  function round1(n) { return Math.round(n * 10) / 10; }

  // °C -> °F, one decimal
  function toF(c) { return round1(c * 9 / 5 + 32); }
  // km/h -> mph, whole number
  function toMph(kmh) { return Math.round(kmh * 0.621371); }
  // meters -> feet, whole number
  function toFt(m) { return Math.round(m * 3.28084); }
  // precipitation mm -> form value: '' none, 'snow' below freezing, else 'rain'
  function precipClass(mm, tempF) {
    if (mm <= 0.1) return '';
    return tempF < 32 ? 'snow' : 'rain';
  }

  // Compose a fresh API payload into the form's stringly units.
  function build(api) {
    var f = toF(api.tempC);
    return {
      temp: String(f),
      wind: String(toMph(api.windKmh)),
      precip: precipClass(api.precipMm, f),
      altitude: String(toFt(api.elevationM))
    };
  }

  /* ---- live fetches ---- */
  function geocode(city) {
    return fetch(GEO_BASE + '?name=' + encodeURIComponent(city) +
      '&count=1&language=en&format=json')
      .then(function (r) { if (!r.ok) throw new Error('geocode ' + r.status); return r.json(); })
      .then(function (data) {
        var hit = data && data.results && data.results[0];
        if (!hit) throw new Error('No location for "' + city + '"');
        return { lat: hit.latitude, lon: hit.longitude, elevationM: hit.elevation || 0 };
      });
  }

  function current(lat, lon) {
    return fetch(FF_BASE + '?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,wind_speed_10m,precipitation&forecast_days=1')
      .then(function (r) { if (!r.ok) throw new Error('weather ' + r.status); return r.json(); })
      .then(function (data) {
        var c = data.current;
        if (!c) throw new Error('no current weather');
        return { tempC: c.temperature_2m, windKmh: c.wind_speed_10m, precipMm: c.precipitation };
      });
  }

  // Home-city live weather -> form-ready payload (rejects on any failure).
  function fetchWeather(city) {
    return geocode(city).then(function (loc) {
      return current(loc.lat, loc.lon).then(function (now) {
        return build({ tempC: now.tempC, windKmh: now.windKmh, precipMm: now.precipMm, elevationM: loc.elevationM });
      });
    });
  }

  window.wx = { toF: toF, toMph: toMph, toFt: toFt, precipClass: precipClass, build: build, geocode: geocode, current: current, fetchWeather: fetchWeather };
})(window);
