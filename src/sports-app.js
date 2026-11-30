(() => {
  const KEY = 'sports-game-log-v1';
  const LEGACY_KEY = 'nfl-game-log-v1';
  const LEGACY_SEED_KEY = 'nfl-game-log-seeded-v1';
  const $ = (selector) => document.querySelector(selector);
  const dialog = $('#gameDialog');
  const confirmDialog = $('#confirmDialog');
  const form = $('#gameForm');
  const API = globalThis.SportsGameLog;
  const state = { games: load(), sport: 'NFL', confirm: null };
  const EXTRA = {
    MLB: ['pitcherHome', 'pitcherAway', 'bullpenHome', 'bullpenAway'],
    NHL: ['goalieHome', 'goalieAway'],
    Soccer: ['xgHome', 'xgAway']
  };
  const EXTRA_LABEL = {
    pitcherHome: 'Home starting pitcher', pitcherAway: 'Away starting pitcher',
    bullpenHome: 'Home bullpen note', bullpenAway: 'Away bullpen note',
    goalieHome: 'Home goalie', goalieAway: 'Away goalie',
    xgHome: 'Home expected goals (xG)', xgAway: 'Away expected goals (xG)'
  };
  const EXTRA_HINT = {
    bullpenHome: 'Rested, overused, etc.', bullpenAway: 'Rested, overused, etc.',
    xgHome: 'Optional, if you track it', xgAway: 'Optional, if you track it'
  };
  let toastTimer;

  function load() {
    let games = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(parsed)) games = parsed.filter((entry) => entry && typeof entry.id === 'string');
    } catch {
      games = [];
    }
    // Migrate the previous NFL-only log so nothing is lost.
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
      if (Array.isArray(legacy)) {
        legacy.forEach((entry) => {
          if (entry && typeof entry.id === 'string' && !games.some((existing) => existing.id === entry.id)) {
            games.push({ ...entry, sport: entry.sport || 'NFL' });
          }
        });
        localStorage.removeItem(LEGACY_KEY);
        localStorage.removeItem(LEGACY_SEED_KEY);
        if (legacy.length) localStorage.setItem(KEY, JSON.stringify(games));
      }
    } catch {
      /* Migration is best-effort; keep going. */
    }
    return games;
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.games));
      $('#storageStatus').textContent = 'Stored in this browser only; not synced or encrypted.';
      return true;
    } catch {
      $('#storageStatus').textContent = 'Browser storage is unavailable. Export a CSV copy.';
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function todayDate() {
    const date = new Date();
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function resultLabel(value) {
    return value === 'H' ? 'Home' : value === 'A' ? 'Away' : value === 'P' ? 'Push' : '—';
  }

  function renderPicker() {
    const container = $('#sportPicker');
    container.innerHTML = API.SPORTS.map((sport) => {
      const count = state.games.filter((game) => game.sport === sport).length;
      return `<button class="sport-btn" type="button" data-sport="${sport}" aria-pressed="${state.sport === sport}">${sport}<small>${API.SPORT_LABELS[sport]} · ${count}</small></button>`;
    }).join('');
    container.querySelectorAll('.sport-btn').forEach((button) => button.addEventListener('click', () => {
      const previous = state.sport;
      state.sport = button.dataset.sport;
      if (previous === state.sport) return;
      renderPicker();
      render();
    }));
  }

  function renderExtraFields() {
    const fields = EXTRA[state.sport] || [];
    const host = $('#extraFields');
    if (!fields.length) {
      host.innerHTML = '';
      return;
    }
    host.classList.add('grid2');
    host.innerHTML = fields.map((field) => {
      const number = field === 'xgHome' || field === 'xgAway';
      const attr = number ? ' type="number" min="0" step="0.1"' : ' maxlength="80"';
      return `<div class="field"><label for="${field}">${escapeHTML(EXTRA_LABEL[field])}</label><input id="${field}" data-extra="${field}"${attr}${number ? ' inputmode="decimal" placeholder="0.0"' : ''}><span>${escapeHTML(EXTRA_HINT[field] || '')}</span></div>`;
    }).join('');
  }

  function renderSummary() {
    const set = state.games.filter((game) => game.sport === state.sport);
    const record = API.record(set);
    $('#gamesLabel').textContent = `${API.SPORT_LABELS[state.sport]} — games logged`;
    $('#gamesCount').textContent = record.totalGames;
    $('#allCount').textContent = `${state.games.length} across all sports`;
    $('#recordValue').textContent = `${record.homeWins.toString().padStart(2, '0')} — ${record.awayWins.toString().padStart(2, '0')}`;
    $('#coversValue').textContent = `${record.homeCovers.toString().padStart(2, '0')} — ${record.awayCovers.toString().padStart(2, '0')}`;
    $('#oversValue').textContent = `${record.overs} — ${record.unders}`;
  }

  function visibleGames() {
    return state.games
      .filter((game) => game.sport === state.sport)
      .sort((a, b) => (Number(b.week) - Number(a.week)) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  function keyFactors(game) {
    switch (game.sport) {
      case 'MLB':
        return escapeHTML([game.pitcherHome ? game.pitcherHome : '(SP TBD)', game.pitcherAway ? game.pitcherAway : '(SP TBD)'].join(' vs '));
      case 'NHL':
        return escapeHTML([game.goalieHome || 'TBD', 'vs', game.goalieAway || 'TBD'].join(' '));
      case 'Soccer':
        return `xG ${Number(game.xgHome).toFixed(1)} — ${Number(game.xgAway).toFixed(1)}`;
      default:
        return '—';
    }
  }

  function renderRows() {
    const list = visibleGames();
    const rows = $('#gameRows');
    const empty = $('#emptyState');
    rows.innerHTML = list.map((game) => {
      const matchup = `${escapeHTML(game.homeTeam)} v ${escapeHTML(game.awayTeam)}`;
      const rest = `${game.homeRest}d / ${game.awayRest}d`;
      const context = [game.weather, game.injuriesHome ? 'H: ' + game.injuriesHome : '', game.injuriesAway ? 'A: ' + game.injuriesAway : ''].filter(Boolean).join(' · ');
      const winnerClass = game.moneylineWinner === 'H' ? 'good' : game.moneylineWinner === 'A' ? 'bad' : 'neutral';
      const atsClass = game.spreadResult === 'H' ? 'good' : game.spreadResult === 'A' ? 'bad' : 'neutral';
      const totalClass = game.totalResult === 'O' ? 'good' : game.totalResult === 'U' ? 'bad' : 'neutral';
      return `<article class="game-row" data-id="${escapeHTML(game.id)}">
        <span class="date">W${escapeHTML(game.week)}<br>${escapeHTML(game.season)}</span>
        <span class="event" title="${matchup}">${matchup}<span class="subline">${escapeHTML(game.venue || 'Venue not set')}</span></span>
        <span class="num" title="Rest days: home / away">${escapeHTML(rest)}</span>
        <span class="key">${keyFactors(game)}</span>
        <span class="key" title="Weather / injuries">${escapeHTML(context || '—')}</span>
        <span class="chip ${winnerClass}">${escapeHTML(resultLabel(game.moneylineWinner))}</span>
        <span class="chip ${atsClass}">${escapeHTML(resultLabel(game.spreadResult))}</span>
        <span class="chip ${totalClass}">${escapeHTML(game.totalResult === 'O' ? 'Over' : game.totalResult === 'U' ? 'Under' : 'Push')}</span>
        <button class="icon-btn" type="button" data-action="delete" aria-label="Delete ${matchup}">×</button>
      </article>`;
    }).join('');
    const hasAny = state.games.length > 0;
    const hasInSport = list.length > 0;
    empty.hidden = hasInSport;
    if (!hasAny) {
      $('#emptyTitle').textContent = 'Your game log starts here.';
      $('#emptyText').textContent = 'Pick a sport above, then add a game to capture its context and result.';
      $('#emptyAdd').style.display = '';
    } else if (!hasInSport) {
      $('#emptyTitle').textContent = `No ${API.SPORT_LABELS[state.sport]} games logged yet.`;
      $('#emptyText').textContent = 'Switch sports above, or log a game for this one.';
      $('#emptyAdd').style.display = 'none';
    }
    $('#clearAll').disabled = !hasAny;
  }

  function patternsRow(entry) {
    const count = entry.count;
    const strong = count >= 3 && (entry.homeWinRate >= 70 || entry.homeWinRate <= 30 || entry.homeCoverRate >= 70 || entry.overRate >= 70);
    const cls = count === 0 ? 'prow dim' : strong ? 'prow strong' : 'prow';
    return `<div class="${cls}"><span class="label" title="${escapeHTML(entry.bucket)}">${escapeHTML(entry.bucket)}</span><span class="num">${count} gms</span><span class="rate">${entry.homeWinRate}%<small>win</small></span><span class="rate">${entry.homeCoverRate}%<small>ATS</small></span></div>`;
  }

  function renderPatterns() {
    const section = $('#patterns');
    const set = state.games.filter((game) => game.sport === state.sport);
    if (set.length < 2) {
      section.hidden = true;
      return;
    }
    const analysis = API.analyzePatterns(set);
    if (!analysis.byRest.length && !analysis.byFavorite.length) {
      section.hidden = true;
      return;
    }
    const rest = analysis.byRest.map(patternsRow).join('');
    const fav = analysis.byFavorite.map(patternsRow).join('');
    $('#patternRest').innerHTML = rest || '<div class="prow dim"><span class="label">No rest data</span><span class="num">0</span><span class="rate">—</span><span class="rate">—</span></div>';
    $('#patternFavorite').innerHTML = fav || '<div class="prow dim"><span class="label">No spread data</span><span class="num">0</span><span class="rate">—</span><span class="rate">—</span></div>';
    $('#patternsNote').textContent = `Rates from ${analysis.totalGames} logged ${API.SPORT_LABELS[state.sport]} games. Bold rows need more samples to trust.`;
    section.hidden = false;
  }

  function teamDataFor(sportKey) {
    const ref = globalThis.SportsTeams;
    return ref && ref.TEAMS[sportKey] ? ref : null;
  }

  function buildTeamSuggestions() {
    const ref = teamDataFor(state.sport);
    if (!ref) { $('#dlTeams').innerHTML = ''; $('#dlVenues').innerHTML = ''; return; }
    const list = ref.TEAMS[state.sport];
    $('#dlTeams').innerHTML = list.map((team) => `<option value="${escapeHTML(team.city)} ${escapeHTML(team.nickname)}"></option>`).join('');
    $('#dlVenues').innerHTML = ref.stadiums(state.sport).map((stadium) => `<option value="${escapeHTML(stadium)}"></option>`).join('');
  }

  function applyTeamHints() {
    const active = !!teamDataFor(state.sport);
    $('#homeTeam').setAttribute('list', active ? 'dlTeams' : '');
    $('#awayTeam').setAttribute('list', active ? 'dlTeams' : '');
    $('#venue').setAttribute('list', active ? 'dlVenues' : '');
    buildTeamSuggestions();
  }

  let lastAutofill = '';
  function autoFillVenue() {
    const ref = teamDataFor(state.sport);
    lastAutofill = '';
    if (!ref) return;
    const hit = ref.lookup(state.sport, $('#homeTeam').value);
    if (hit) {
      const venue = $('#venue');
      if (!venue.value || venue.value === lastAutofill) {
        venue.value = hit.stadium;
        lastAutofill = hit.stadium;
      }
    }
  }

  function render() {
    renderExtraFields();
    applyTeamHints();
    renderSummary();
    renderPatterns();
    renderRows();
  }

  function resetForm() {
    form.reset();
    $('#formError').textContent = '';
    $('#sport').value = state.sport;
    $('#season').value = new Date().getFullYear();
    $('#gameDate').value = todayDate();
    $('#week').value = '';
    renderExtraFields();
  }

  function open() {
    resetForm();
    applyTeamHints();
    dialog.showModal();
    setTimeout(() => $('#homeTeam').focus(), 0);
  }

  function closeForm() { dialog.close(); }

  function numField(name, fallback) {
    const raw = $(`#${name}`)?.value;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && raw !== '' ? parsed : fallback;
  }

  function makeId() {
    return globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function save(event) {
    event.preventDefault();
    const extra = (EXTRA[state.sport] || []).map((field) => [field, $(`#${field}`)?.value || '']);
    const game = Object.fromEntries(extra);
    Object.assign(game, {
      sport: $('#sport').value,
      season: numField('season', new Date().getFullYear()),
      week: numField('week', 1),
      date: $('#gameDate').value,
      homeTeam: $('#homeTeam').value,
      awayTeam: $('#awayTeam').value,
      venue: $('#venue').value,
      homeRest: numField('homeRest', 0),
      awayRest: numField('awayRest', 0),
      weather: $('#weather').value,
      injuriesHome: $('#injuriesHome').value,
      injuriesAway: $('#injuriesAway').value,
      spreadHome: numField('spreadHome', 0),
      total: numField('total', 0),
      moneylineWinner: $('#moneylineWinner').value,
      spreadResult: $('#spreadResult').value,
      totalResult: $('#totalResult').value,
      notes: $('#notes').value,
      id: makeId(),
      createdAt: new Date().toISOString()
    });
    const error = API.validateGame(game);
    if (error) {
      $('#formError').textContent = error;
      return;
    }
    state.games.push(API.addGame(game));
    persist();
    renderPicker();
    render();
    closeForm();
    showToast('Game saved to this browser.');
  }

  function requestConfirmation(id = null) {
    state.confirm = id;
    $('#confirmTitle').textContent = id ? 'Delete this game?' : 'Clear the game log?';
    $('#confirmText').textContent = id ? 'This removes the selected row.' : 'This removes all logged games from this browser.';
    $('#confirmYes').textContent = id ? 'Delete game' : 'Clear log';
    confirmDialog.showModal();
  }

  function confirmAction() {
    if (!state.confirm) return;
    if (typeof state.confirm === 'string') {
      state.games = state.games.filter((game) => game.id !== state.confirm);
      showToast('Game deleted.');
    } else {
      state.games = [];
      showToast('Game log cleared.');
    }
    state.confirm = null;
    persist();
    renderPicker();
    render();
    confirmDialog.close();
  }

  function csvCell(value) {
    return `"${String(value ?? '').replaceAll('"', '""')}"`;
  }

  function exportCsv() {
    if (!state.games.length) {
      showToast('Log a game before exporting.');
      return;
    }
    const columns = [
      ['sport', 'sport'], ['season', 'season'], ['week', 'week'], ['date', 'date'],
      ['home', 'homeTeam'], ['away', 'awayTeam'], ['venue', 'venue'],
      ['home_rest', 'homeRest'], ['away_rest', 'awayRest'],
      ['weather', 'weather'], ['injuries_home', 'injuriesHome'], ['injuries_away', 'injuriesAway'],
      ['pitcher_home', 'pitcherHome'], ['pitcher_away', 'pitcherAway'],
      ['bullpen_home', 'bullpenHome'], ['bullpen_away', 'bullpenAway'],
      ['goalie_home', 'goalieHome'], ['goalie_away', 'goalieAway'],
      ['xg_home', 'xgHome'], ['xg_away', 'xgAway'],
      ['spread_home', 'spreadHome'], ['total', 'total'],
      ['moneyline_winner', 'moneylineWinner'], ['spread_result', 'spreadResult'], ['total_result', 'totalResult'],
      ['notes', 'notes']
    ];
    const lines = [columns.map(([header]) => header).join(',')];
    for (const game of state.games) {
      lines.push(columns.map(([, field]) => csvCell(game[field])).join(','));
    }
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `game-log-${todayDate()}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported.');
  }

  function renderSportOptions() {
    $('#sport').innerHTML = API.SPORTS.map((sport) => `<option value="${sport}">${sport} — ${API.SPORT_LABELS[sport]}</option>`).join('');
  }

  $('#addGame').addEventListener('click', open);
  $('#emptyAdd').addEventListener('click', open);
  $('#homeTeam').addEventListener('input', autoFillVenue);
  $('#closeForm').addEventListener('click', closeForm);
  $('#cancelForm').addEventListener('click', closeForm);
  form.addEventListener('submit', save);
  $('#sport').addEventListener('change', (event) => {
    state.sport = event.target.value;
    renderExtraFields();
  });
  $('#gameRows').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="delete"]');
    if (button) requestConfirmation(button.closest('.game-row').dataset.id);
  });
  $('#clearAll').addEventListener('click', () => requestConfirmation());
  $('#confirmClose').addEventListener('click', () => { state.confirm = null; confirmDialog.close(); });
  $('#confirmCancel').addEventListener('click', () => { state.confirm = null; confirmDialog.close(); });
  $('#confirmYes').addEventListener('click', confirmAction);
  $('#exportCsv').addEventListener('click', exportCsv);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) closeForm(); });
  confirmDialog.addEventListener('click', (event) => {
    if (event.target === confirmDialog) { state.confirm = null; confirmDialog.close(); }
  });
  renderSportOptions();
  buildTeamSuggestions();
  renderPicker();
  render();
})();
