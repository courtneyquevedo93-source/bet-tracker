/* ESPN public-data pull for the predictions form.
   StatMuse itself is not fetchable (no CORS, no public JSON API) and ESPN's
   scoreboard/odds endpoints block cross-origin browser requests, so this uses
   ESPN's standings endpoint (site.web.api.espn.com), which is keyless and
   CORS-open: it auto-fills a game's team records, home/road splits, and points
   per game. Betting lines are NOT auto-filled (no CORS-open odds source that
   would work from a static page). Like the weather button, this is a prefill --
   every field stays editable by hand. */
(function (window) {
  'use strict';

  var STANDINGS = 'https://site.web.api.espn.com/apis/v2/sports/' +
    'SPORT/leag/standings';

  // Tracker sport -> ESPN sport/league slug (soccer excluded: no stable slug).
  var SPORTS = {
    NFL: 'football/nfl',
    NBA: 'basketball/nba',
    NHL: 'hockey/nhl',
    WNBA: 'basketball/wnba',
    MLB: 'baseball/mlb',
    CFB: 'football/college-football',
    CBB: 'basketball/mens-college-basketball'
  };

  function norm(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function stat(entry, key) {
    const list = (entry && entry.stats) || [];
    for (const s of list) {
      if (String(s.name).toLowerCase() === String(key).toLowerCase()) return s.displayValue;
    }
    return null;
  }

  // Map every team's standings entry by normalized display name.
  function index(data) {
    const map = {};
    const children = (data && data.children) || [];
    for (const child of children) {
      const entries = child && child.standings && child.standings.entries;
      if (!entries) continue;
      for (const entry of entries) {
        const name = entry && entry.team && entry.team.displayName;
        if (name) map[norm(name)] = entry;
      }
    }
    return map;
  }

  // Form-fill fields for one team's standings entry (null if entry missing).
  function teamFields(entry) {
    if (!entry) return null;
    const wins = Number(stat(entry, 'wins'));
    const losses = Number(stat(entry, 'losses'));
    const ties = Number(stat(entry, 'ties')) || 0;
    const pointsFor = Number(stat(entry, 'pointsFor'));
    const games = Number.isFinite(wins) && Number.isFinite(losses) ? wins + losses + ties : NaN;
    return {
      record: stat(entry, 'overall'),
      homeRec: stat(entry, 'Home'),
      roadRec: stat(entry, 'Road'),
      ppg: Number.isFinite(games) && games > 0 && Number.isFinite(pointsFor)
        ? Number((pointsFor / games).toFixed(1))
        : null
    };
  }

  // Pure: turn a standings payload into the form-fill object.
  function buildAutofill(homeLabel, awayLabel, data) {
    const map = index(data);
    const home = teamFields(map[norm(homeLabel)]);
    const away = teamFields(map[norm(awayLabel)]);
    if (!home || !away) return { found: false };
    return {
      found: true,
      homeRecord: home.record,
      awayRecord: away.record,
      homeHomeRec: home.homeRec,
      awayRoadRec: away.roadRec,
      homePPG: home.ppg,
      awayPPG: away.ppg
    };
  }

  // Fetch the current standings for a sport and autofill.
  function autofill(sport, homeLabel, awayLabel) {
    const slug = SPORTS[sport];
    if (!slug) return Promise.reject(new Error('Auto-fill supports NFL, NBA, NHL, WNBA, MLB, college football and basketball for now.'));
    const [sportPath, league] = slug.split('/');
    return fetch(STANDINGS.replace('SPORT', sportPath).replace('leag', league))
      .then((r) => { if (!r.ok) throw new Error('ESPN ' + r.status); return r.json(); })
      .then((data) => buildAutofill(homeLabel, awayLabel, data));
  }

  window.espn = {
    norm: norm,
    index: index,
    buildAutofill: buildAutofill,
    autofill: autofill,
    sportsLeagues: SPORTS
  };
})(window);
