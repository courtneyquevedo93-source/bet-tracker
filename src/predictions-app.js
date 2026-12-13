(function () {
  'use strict';

  var STORAGE_KEY = 'personal-predictions-v1';
  var LEDGER_KEY = 'personal-bet-ledger-v1';

  function read() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function write(predictions) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(predictions));
  }

  function loadBets() {
    try {
      var parsed = JSON.parse(localStorage.getItem(LEDGER_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter(function (bet) { return bet && typeof bet.id === 'string'; }) : [];
    } catch (error) {
      return [];
    }
  }

  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value.trim(); }
  function numVal(id) {
    var value = $(id).value.trim();
    return value === '' ? '' : Number(value);
  }

  function teamValue(id) {
    var select = $(id);
    if (select.value === '__other__') return val(id + 'Other');
    return select.value;
  }

  function teamCity(label) {
    var sport = val('sport');
    var list = (globalThis.SportsTeams && SportsTeams.TEAMS && SportsTeams.TEAMS[sport]) || [];
    for (var i = 0; i < list.length; i++) {
      var team = list[i];
      if (!team || !team.city) continue;
      var nick = team.nickname || team.nick;
      var built = nick && team.city.toLowerCase().endsWith(nick.toLowerCase())
        ? team.city
        : (nick ? team.city + ' ' + nick : team.city);
      if (built === label || team.city === label) return team.city;
    }
    return null;
  }

  function populateTeams() {
    var sport = val('sport');
    var list = (globalThis.SportsTeams && SportsTeams.TEAMS && SportsTeams.TEAMS[sport]) || [];
    var options = ['<option value="">— choose —</option>'];
    list.forEach(function (team) {
      var label = team.city.toLowerCase().endsWith(team.nickname.toLowerCase())
        ? team.city
        : team.city + ' ' + team.nickname;
      options.push('<option value="' + label + '">' + label + '</option>');
    });
    options.push('<option value="__other__">Other…</option>');
    ['homeTeam', 'awayTeam'].forEach(function (id) {
      var select = $(id);
      select.innerHTML = options.join('');
      select.value = '';
      $(id + 'Other').hidden = true;
      $(id + 'Other').value = '';
    });
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function sideLabel(side) {
    return { home: 'Home', away: 'Away', over: 'Over', under: 'Under', even: 'Even / no lean' }[side] || side;
  }

  function leanCard(title, lean, sideClass) {
    var card = document.createElement('div');
    card.className = 'lean-card';
    var side = document.createElement('p');
    side.className = 'lean-side ' + (lean.side === 'even' ? 'even' : sideClass);
    side.textContent = sideLabel(lean.side);
    var conf = document.createElement('p');
    conf.className = 'conf ' + lean.confidence;
    conf.textContent = lean.confidence + ' confidence';
    var list = document.createElement('ul');
    lean.reasons.forEach(function (reason) {
      var item = document.createElement('li');
      item.textContent = reason;
      list.appendChild(item);
    });
    card.appendChild(document.createElement('h3')).textContent = title;
    card.appendChild(side);
    card.appendChild(conf);
    card.appendChild(list);
    return card;
  }

  var currentLean = null;

  function renderLean() {
    if (!currentLean) return;
    $('leanPanel').hidden = false;
    $('leanSub').textContent = currentLean.homeTeam + ' (home) v ' + currentLean.awayTeam + ' (away)';
    var grid = $('leanGrid');
    grid.innerHTML = '';
    grid.appendChild(leanCard('Winner (moneyline)', currentLean.winner, currentLean.winner.side === 'home' ? 'home' : 'away'));
    grid.appendChild(leanCard('Against the spread', currentLean.spread, currentLean.spread.side === 'home' ? 'home' : 'away'));
    grid.appendChild(leanCard('Over / under', currentLean.total, currentLean.total.side === 'over' ? 'over' : 'under'));
    $('savePred').disabled = false;
  }

  function buildLean() {
    var home = teamValue('homeTeam');
    var away = teamValue('awayTeam');
    if (!home || !away) {
      toast('Enter both teams first.');
      return;
    }
    currentLean = Predict.getLean({
      sport: val('sport'),
      homeTeam: home,
      awayTeam: away,
      venue: val('venue'),
      homeRecord: val('homeRecord'),
      awayRecord: val('awayRecord'),
      homeRest: numVal('homeRest'),
      awayRest: numVal('awayRest'),
      homeForm: val('homeForm'),
      awayForm: val('awayForm'),
      homeHomeRec: val('homeHomeRec'),
      awayRoadRec: val('awayRoadRec'),
      homeSOS: val('homeSOS'),
      awaySOS: val('awaySOS'),
      homeStarOut: numVal('homeStarOut'),
      awayStarOut: numVal('awayStarOut'),
      temp: numVal('temp'),
      wind: numVal('wind'),
      precip: val('precip'),
      altitude: numVal('altitude'),
      pace: val('pace'),
      indoor: $('indoor').checked,
      homeOut: numVal('homeOut'),
      awayOut: numVal('awayOut'),
      spread: numVal('spread'),
      spreadOpen: numVal('spreadOpen'),
      total: numVal('total'),
      totalOpen: numVal('totalOpen'),
      homePPG: numVal('homePPG'),
      awayPPG: numVal('awayPPG')
    });
    renderLean();
  }

  function savePrediction() {
    if (!currentLean) return;
    var predictions = read();
    predictions.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
      sport: val('sport'),
      homeTeam: currentLean.homeTeam,
      awayTeam: currentLean.awayTeam,
      factors: currentLean.factors || [],
      homeSOS: val('homeSOS'),
      awaySOS: val('awaySOS'),
      homeStarOut: numVal('homeStarOut') || 0,
      awayStarOut: numVal('awayStarOut') || 0,
      spreadOpen: numVal('spreadOpen') || '',
      totalOpen: numVal('totalOpen') || '',
      winner: { side: currentLean.winner.side, confidence: currentLean.winner.confidence },
      spread: { side: currentLean.spread.side, confidence: currentLean.spread.confidence },
      total: { side: currentLean.total.side, confidence: currentLean.total.confidence },
      winnerResult: null,
      spreadResult: null,
      totalResult: null,
      action: null,
      betId: null
    });
    write(predictions);
    renderRecord();
    toast('Prediction saved.');
  }

  function resultSelect(market, prediction) {
    var options = { winner: ['', 'home', 'away', 'push'], spread: ['', 'home', 'away', 'push'], total: ['', 'over', 'under', 'push'] }[market];
    var labels = { home: 'Home', away: 'Away', over: 'Over', under: 'Under', push: 'Push' };
    var select = document.createElement('select');
    select.setAttribute('aria-label', market + ' result');
    options.forEach(function (value) {
      var option = document.createElement('option');
      option.value = value;
      option.textContent = value ? labels[value] : '— result —';
      if (value === prediction[market + 'Result']) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      var predictions = read();
      var target = predictions.find(function (p) { return p.id === prediction.id; });
      if (target) {
        target[market + 'Result'] = select.value || null;
        write(predictions);
        renderRecord();
        toast('Recorded.');
      }
    });
    return select;
  }

  function actionSelect(prediction) {
    var select = document.createElement('select');
    select.setAttribute('aria-label', 'Did you bet this lean?');
    [['', '— bet? —'], ['followed', 'Followed'], ['passed', 'Passed'], ['faded', 'Faded']].forEach(function (pair) {
      var option = document.createElement('option');
      option.value = pair[0];
      option.textContent = pair[1];
      if (pair[0] === prediction.action) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      var predictions = read();
      var target = predictions.find(function (p) { return p.id === prediction.id; });
      if (target) {
        target.action = select.value || null;
        write(predictions);
        renderRecord();
        toast('Bet action recorded.');
      }
    });
    return select;
  }

  function betSelect(prediction) {
    var bets = loadBets();
    var select = document.createElement('select');
    select.setAttribute('aria-label', 'Link a ledger bet');
    var blank = document.createElement('option');
    blank.value = '';
    blank.textContent = '— link a bet —';
    if (!prediction.betId) blank.selected = true;
    select.appendChild(blank);
    bets.forEach(function (bet) {
      var option = document.createElement('option');
      option.value = bet.id;
      option.textContent = bet.event + ' · ' + bet.selection + ' (' + bet.stake + ' @ ' + bet.odds + ')';
      if (bet.id === prediction.betId) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      var predictions = read();
      var target = predictions.find(function (p) { return p.id === prediction.id; });
      if (target) {
        target.betId = select.value || null;
        write(predictions);
        renderRecord();
        toast('Bet linked.');
      }
    });
    return select;
  }

  function statCell(stat) {
    var cell = document.createElement('td');
    cell.className = 'num';
    if (!stat || !stat.picks) {
      cell.textContent = '—';
      cell.classList.add('dim');
      return cell;
    }
    cell.textContent = stat.accuracy + '% (' + stat.picks + ')';
    if (!stat.meaningful) cell.classList.add('dim');
    else if (stat.accuracy >= 60) cell.classList.add('hot');
    else if (stat.accuracy < 50) cell.classList.add('cold');
    return cell;
  }

  function edgeTable(headers, rows) {
    var table = document.createElement('table');
    table.className = 'edge-table';
    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    headers.forEach(function (header) {
      var th = document.createElement('th');
      th.textContent = header;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = document.createElement('tbody');
    rows.forEach(function (row) {
      var tr = document.createElement('tr');
      var label = document.createElement('td');
      label.textContent = row[0];
      tr.appendChild(label);
      row.slice(1).forEach(function (stat) { tr.appendChild(statCell(stat)); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return table;
  }

  function renderEdge(summary) {
    var markets = [['winner', 'Winner'], ['spread', 'ATS'], ['total', 'Total']];

    var sportBox = $('edgeSport');
    sportBox.innerHTML = '';
    var sports = Object.keys(summary.bySport).sort();
    if (!sports.length) {
      sportBox.textContent = 'No settled picks yet.';
      sportBox.classList.add('dim');
    } else {
      sportBox.classList.remove('dim');
      var sportRows = sports.map(function (sport) {
        return [sport].concat(markets.map(function (pair) { return summary.bySport[sport][pair[0]]; }));
      });
      sportBox.appendChild(edgeTable(['Sport'].concat(markets.map(function (pair) { return pair[1]; })), sportRows));
    }

    var confBox = $('edgeConf');
    confBox.innerHTML = '';
    var confRows = markets.map(function (pair) {
      var bucket = summary.byConfidence[pair[0]] || {};
      return [pair[1], bucket.high, bucket.medium, bucket.low];
    });
    confBox.appendChild(edgeTable(['Market', 'High', 'Medium', 'Low'], confRows));

    var factorBox = $('edgeFactor');
    factorBox.innerHTML = '';
    var factorLabels = {
      record: 'Record edge', home: 'Home field', rest: 'Rest advantage',
      injuries: 'Injuries', star: 'Star players out', form: 'Recent form',
      weather: 'Weather', altitude: 'Altitude', pace: 'Game pace',
      scoring: 'Scoring averages', sos: 'Strength of schedule', line: 'Line movement'
    };
    var factorRows = Object.keys(summary.byFactor)
      .sort(function (a, b) { return summary.byFactor[b].picks - summary.byFactor[a].picks; })
      .map(function (factor) {
        return [factorLabels[factor] || factor, summary.byFactor[factor]];
      });
    if (!factorRows.length) {
      factorBox.textContent = 'No settled picks with factors yet.';
      factorBox.classList.add('dim');
    } else {
      factorBox.classList.remove('dim');
      factorBox.appendChild(edgeTable(['Factor', 'Accuracy'], factorRows));
    }

    var actionBox = $('edgeAction');
    actionBox.innerHTML = '';
    var actionLabels = { followed: 'Followed', passed: 'Passed', faded: 'Faded' };
    var actionRows = ['followed', 'passed', 'faded']
      .filter(function (action) { return summary.byAction[action]; })
      .map(function (action) { return [actionLabels[action], summary.byAction[action]]; });
    if (!actionRows.length) {
      actionBox.textContent = 'Mark each prediction as followed, passed, or faded to see the difference.';
      actionBox.classList.add('dim');
    } else {
      actionBox.classList.remove('dim');
      actionBox.appendChild(edgeTable(['Action', 'Accuracy'], actionRows));
    }
  }

  function unitsLabel(prediction) {
    if (prediction.action === 'faded') return 'fade — skip';
    var u = function (conf) { return Predict.stakeUnits(conf, prediction.action); };
    return 'W ' + u(prediction.winner.confidence) + 'u \u00b7 A ' + u(prediction.spread.confidence) + 'u \u00b7 T ' + u(prediction.total.confidence) + 'u';
  }

  function renderRecord() {
    var predictions = read();
    $('clearPreds').disabled = predictions.length === 0;
    var summary = Predict.summarizePredictions(predictions);
    var accGrid = $('accGrid');
    accGrid.innerHTML = '';
    [['winner', 'Winner'], ['spread', 'Against the spread'], ['total', 'Over / under']].forEach(function (pair) {
      var market = pair[0];
      var stat = summary[market];
      var box = document.createElement('div');
      box.className = 'acc';
      var k = document.createElement('div');
      k.className = 'k';
      k.textContent = pair[1];
      var v = document.createElement('div');
      v.className = 'v';
      v.textContent = stat.picks ? stat.accuracy + '%' : '—';
      if (stat.picks && !stat.meaningful) v.style.opacity = '0.55';
      var n = document.createElement('div');
      n.className = 'n';
      n.textContent = stat.picks
        ? stat.correct + ' of ' + stat.picks + ' right' + (stat.meaningful ? '' : ' · not meaningful yet')
        : 'No results yet';
      box.appendChild(k); box.appendChild(v); box.appendChild(n);
      accGrid.appendChild(box);
    });

    renderEdge(summary);

    var rows = $('predRows');
    rows.innerHTML = '';
    $('predEmpty').hidden = predictions.length > 0;
    predictions.forEach(function (prediction) {
      var row = document.createElement('div');
      row.className = 'pred-row';
      var matchup = document.createElement('div');
      matchup.className = 'matchup';
      var b = document.createElement('b');
      b.textContent = prediction.homeTeam + ' v ' + prediction.awayTeam;
      var span = document.createElement('span');
      span.textContent = prediction.sport + ' · ' + new Date(prediction.createdAt).toLocaleDateString() +
        ' · lean ' + sideLabel(prediction.winner.side) + ' / ' + sideLabel(prediction.spread.side) + ' / ' + sideLabel(prediction.total.side);
      matchup.appendChild(b); matchup.appendChild(span);
      row.appendChild(matchup);
      var units = document.createElement('div');
      units.className = 'units';
      units.textContent = unitsLabel(prediction);
      units.title = 'Suggested stake (fractional-Kelly units from confidence — not true Kelly until a calibrated win prob exists)';
      row.appendChild(units);
      row.appendChild(actionSelect(prediction));
      row.appendChild(betSelect(prediction));
      row.appendChild(resultSelect('winner', prediction));
      row.appendChild(resultSelect('spread', prediction));
      row.appendChild(resultSelect('total', prediction));
      var del = document.createElement('button');
      del.className = 'del';
      del.textContent = '×';
      del.setAttribute('aria-label', 'Delete prediction');
      del.addEventListener('click', function () {
        write(read().filter(function (p) { return p.id !== prediction.id; }));
        renderRecord();
        toast('Prediction removed.');
      });
      row.appendChild(del);
      rows.appendChild(row);
    });
  }

  function exportCsv() {
    var predictions = read();
    if (!predictions.length) {
      toast('Nothing to export yet.');
      return;
    }
    var header = ['date', 'sport', 'home', 'away', 'home_sos', 'away_sos', 'home_stars_out', 'away_stars_out', 'winner_lean', 'winner_conf', 'spread_lean', 'spread_conf', 'total_lean', 'total_conf', 'stake_units', 'spread_open', 'total_open', 'winner_result', 'spread_result', 'total_result', 'action', 'linked_bet', 'factors'];
    var rows = predictions.map(function (p) {
      return [p.createdAt, p.sport, p.homeTeam, p.awayTeam,
        p.homeSOS || '', p.awaySOS || '', p.homeStarOut || 0, p.awayStarOut || 0,
        p.winner.side, p.winner.confidence,
        p.spread.side, p.spread.confidence,
        p.total.side, p.total.confidence,
        unitsLabel(p),
        p.spreadOpen || '', p.totalOpen || '',
        p.winnerResult || '', p.spreadResult || '', p.totalResult || '',
        p.action || '', p.betId || '', (p.factors || []).join('|')];
    });
    var csv = [header].concat(rows).map(function (row) {
      return row.map(function (cell) {
        var s = String(cell);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'predictions-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('CSV exported.');
  }

  function clearAll() {
    if (!read().length) return;
    write([]);
    renderRecord();
    toast('Prediction record cleared.');
  }

  $('fetchWeather').addEventListener('click', function () {
    var home = teamValue('homeTeam');
    if (!home) { toast('Choose a home team first.'); return; }
    var city = teamCity(home);
    if (!city) { toast('Could not map "' + home + '" to a city \u2014 enter weather manually.'); return; }
    var btn = $('fetchWeather');
    var original = btn.textContent;
    btn.disabled = true; btn.textContent = 'Fetching\u2026';
    wx.fetchWeather(city).then(function (w) {
      $('temp').value = w.temp;
      $('wind').value = w.wind;
      $('precip').value = w.precip;
      $('altitude').value = w.altitude;
      toast('Weather filled for ' + city + '.');
    }).catch(function (err) {
      toast('Weather fetch failed: ' + err.message);
    }).finally(function () {
      btn.disabled = false; btn.textContent = original;
    });
  });

// Worker URL: load saved value, save on click.
  var workerInput = $('workerUrl');
  if (workerInput) {
    workerInput.value = espn.workerUrl();
    $('saveWorker').addEventListener('click', function () {
      try { localStorage.setItem('espn-worker-url', workerInput.value.trim()); } catch (e) {}
      toast(workerInput.value.trim() ? 'Worker URL saved — auto-fill now pulls injuries, rest, form & lines.' : 'Worker URL cleared — auto-fill is back to records/splits/PPG only.');
    });
  }

  $('espnFill').addEventListener('click', function () {
    var sport = val('sport');
    var home = teamValue('homeTeam');
    var away = teamValue('awayTeam');
    if (!home || !away) { toast('Choose both teams first.'); return; }
    var btn = $('espnFill');
    var original = btn.textContent;
    btn.disabled = true; btn.textContent = 'Filling\u2026';
    espn.autofill(sport, home, away).then(function (out) {
      if (!out.found) {
        toast('Could not find that matchup on today\u2019s board \u2014 check the teams or pick a game scheduled today.');
        return;
      }
      var fields = [
        ['homeRecord', out.homeRecord], ['awayRecord', out.awayRecord],
        ['homeHomeRec', out.homeHomeRec], ['awayRoadRec', out.awayRoadRec],
        ['homePPG', out.homePPG], ['awayPPG', out.awayPPG],
        ['homeOut', out.homeOut], ['awayOut', out.awayOut],
        ['homeRest', out.homeRest], ['awayRest', out.awayRest],
        ['homeForm', out.homeForm], ['awayForm', out.awayForm],
        ['spread', out.spread], ['spreadOpen', out.spreadOpen],
        ['total', out.total], ['totalOpen', out.totalOpen],
        ['homeML', out.homeML], ['awayML', out.awayML]
      ];
      var filled = 0;
      fields.forEach(function (pair) {
        if (pair[1] !== null && pair[1] !== undefined && pair[1] !== '') {
          $(pair[0]).value = pair[1];
          filled += 1;
        }
      });
      toast('Filled ' + filled + ' fields from ESPN (' + home + ' v ' + away + ').');
    }).catch(function (err) {
      toast('ESPN auto-fill failed: ' + err.message);
    }).finally(function () {
      btn.disabled = false; btn.textContent = original;
    });
  });

  $('getLean').addEventListener('click', buildLean);
  $('savePred').addEventListener('click', savePrediction);
  $('clearPreds').addEventListener('click', clearAll);
  $('exportPreds').addEventListener('click', exportCsv);
  $('sport').addEventListener('change', populateTeams);
  ['homeTeam', 'awayTeam'].forEach(function (id) {
    $(id).addEventListener('change', function () {
      $(id + 'Other').hidden = $(id).value !== '__other__';
      if ($(id).value !== '__other__') $(id + 'Other').value = '';
    });
    $(id + 'Other').addEventListener('keydown', function (event) {
      if (event.key === 'Enter') buildLean();
    });
  });

  populateTeams();
  renderRecord();
})();