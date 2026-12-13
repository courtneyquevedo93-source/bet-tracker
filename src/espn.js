/* ESPN public-data pull for the predictions form.
   StatMuse itself is not fetchable (no CORS, no public JSON API). ESPN's
   standings endpoint (site.web.api.espn.com) is keyless and CORS-open, so it
   auto-fills records, home/road splits, and PPG directly. Everything else
   (schedule -> rest + last-5 form, injuries -> key players out, scoreboard ->
   betting lines) lives on site.api.espn.com, which blocks cross-origin
   browser requests. Those unlock when the user pastes a Cloudflare Worker URL
   (see worker.js in the repo): the worker fetches ESPN server-side and adds
   CORS headers. Without a worker URL the button still works, filling the
   standings fields only. Like the weather button, this is a prefill -- every
   field stays editable by hand. */
(function (window) {
  'use strict';

  var STANDINGS = 'https://site.web.api.espn.com/apis/v2/sports/' +
    'SPORT/leag/standings';
  var WORKER_KEY = 'espn-worker-url';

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
      id: entry.team && entry.team.id,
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

  // Pure: count key players out (Out/Doubtful/Questionable; Active excluded).
  function parseInjuries(data) {
    const list = (data && data.injuries) || [];
    return list.filter((i) => {
      const s = String(i && i.status || '').toLowerCase();
      return s === 'out' || s === 'doubtful' || s === 'questionable';
    }).length;
  }

  // Pure: for the next upcoming game, days of rest and last-5 form (W-L).
  function parseSchedule(data, teamId, nowIso) {
    const events = (data && data.events) || [];
    if (!events.length) return { rest: null, form: null };
    const sorted = events.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const now = new Date(nowIso).getTime();
    let target = -1;
    for (let i = 0; i < sorted.length; i++) {
      if (new Date(sorted[i].date).getTime() >= now) { target = i; break; }
    }
    if (target < 0) return { rest: null, form: null };
    let rest = null;
    if (target > 0) {
      const diff = new Date(sorted[target].date).getTime() - new Date(sorted[target - 1].date).getTime();
      rest = Math.round(diff / 86400000);
    }
    const results = [];
    for (let i = target - 1; i >= 0 && results.length < 5; i--) {
      const comps = (sorted[i].competitions && sorted[i].competitions[0] &&
        sorted[i].competitions[0].competitors) || [];
      const us = comps.find((c) => String(c.team && c.team.id) === String(teamId));
      if (us) results.push(us.winner ? 'W' : 'L');
    }
    const form = results.length ? (results.length - results.filter((r) => r === 'L').length) + '-' + results.filter((r) => r === 'L').length : null;
    return { rest: rest, form: form };
  }

  // Pure: current + opening spread/total for the game matching both labels
  // (falls back to the first event with odds when labels are omitted).
  function parseScoreboard(data, homeLabel, awayLabel) {
    const events = (data && data.events) || [];
    let event = null;
    if (homeLabel && awayLabel) {
      const hn = norm(homeLabel), an = norm(awayLabel);
      for (const e of events) {
        const comps = (e.competitions && e.competitions[0] && e.competitions[0].competitors) || [];
        const names = comps.map((c) => norm(c.team && c.team.displayName));
        if (names.indexOf(hn) >= 0 && names.indexOf(an) >= 0) { event = e; break; }
      }
    }
    if (!event) event = events.find((e) => e.competitions && e.competitions[0] && e.competitions[0].odds);
    if (!event) return { spread: null, spreadOpen: null, total: null, totalOpen: null };
    const odds = event.competitions[0].odds && event.competitions[0].odds[0];
    if (!odds) return { spread: null, spreadOpen: null, total: null, totalOpen: null };
    const num = (v) => { const n = Number(String(v).replace(/^[^0-9.-]+/, '')); return Number.isFinite(n) ? n : null; };
    const ps = odds.pointSpread && odds.pointSpread.home;
    const tot = odds.total && odds.total.over;
    return {
      spread: ps && ps.close ? num(ps.close.line) : null,
      spreadOpen: ps && ps.open ? num(ps.open.line) : null,
      total: tot && tot.close ? num(tot.close.line) : null,
      totalOpen: tot && tot.open ? num(tot.open.line) : null
    };
  }

  // Saved Cloudflare Worker URL ('' when unset or localStorage unavailable).
  function workerUrl() {
    try {
      if (typeof localStorage === 'undefined') return '';
      return String(localStorage.getItem(WORKER_KEY) || '').trim();
    } catch (e) { return ''; }
  }

  // Fetch one ESPN feed: through the worker when configured, else direct
  // (direct mode only supports standings, which is CORS-open).
  function fetchJson(kind, sport, team) {
    const slug = SPORTS[sport];
    if (!slug) return Promise.reject(new Error('Auto-fill supports NFL, NBA, NHL, WNBA, MLB, college football and basketball for now.'));
    const [sportPath, league] = slug.split('/');
    const worker = workerUrl();
    let url;
    if (worker) {
      url = worker + '?kind=' + encodeURIComponent(kind) +
        '&sport=' + encodeURIComponent(slug) +
        (team ? '&team=' + encodeURIComponent(team) : '');
    } else if (kind === 'standings') {
      url = STANDINGS.replace('SPORT', sportPath).replace('leag', league);
    } else {
      return Promise.reject(new Error('Set a Worker URL to auto-fill injuries, rest, form, and lines.'));
    }
    return fetch(url)
      .then((r) => { if (!r.ok) throw new Error('ESPN ' + r.status); return r.json(); });
  }

  // Fetch standings + (with a worker) schedule/injuries/scoreboard, and build
  // the full form-fill payload. Without a worker: standings fields only.
  function autofill(sport, homeLabel, awayLabel) {
    return fetchJson('standings', sport)
      .then((data) => {
        const map = index(data);
        const home = teamFields(map[norm(homeLabel)]);
        const away = teamFields(map[norm(awayLabel)]);
        if (!home || !away) return { found: false };
        const base = {
          found: true,
          homeRecord: home.record,
          awayRecord: away.record,
          homeHomeRec: home.homeRec,
          awayRoadRec: away.roadRec,
          homePPG: home.ppg,
          awayPPG: away.ppg
        };
        if (!workerUrl()) return base;
        const now = new Date().toISOString();
        return Promise.all([
          fetchJson('schedule', sport, home.id).then((d) => parseSchedule(d, home.id, now)),
          fetchJson('schedule', sport, away.id).then((d) => parseSchedule(d, away.id, now)),
          fetchJson('injuries', sport, home.id).then(parseInjuries),
          fetchJson('injuries', sport, away.id).then(parseInjuries),
          fetchJson('scoreboard', sport).then((d) => parseScoreboard(d, homeLabel, awayLabel))
        ]).then(([hSched, aSched, hOut, aOut, lines]) => {
          return Object.assign(base, {
            homeRest: hSched.rest, awayRest: aSched.rest,
            homeForm: hSched.form, awayForm: aSched.form,
            homeOut: hOut, awayOut: aOut,
            spread: lines.spread, spreadOpen: lines.spreadOpen,
            total: lines.total, totalOpen: lines.totalOpen
          });
        });
      });
  }

  window.espn = {
    norm: norm,
    index: index,
    buildAutofill: buildAutofill,
    parseInjuries: parseInjuries,
    parseSchedule: parseSchedule,
    parseScoreboard: parseScoreboard,
    workerUrl: workerUrl,
    autofill: autofill,
    sportsLeagues: SPORTS
  };
})(window);
