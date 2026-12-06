(function () {
  'use strict';

  var STORAGE_KEY = 'personal-predictions-v1';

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
            temp: numVal('temp'),
            wind: numVal('wind'),
            precip: val('precip'),
            altitude: numVal('altitude'),
            pace: val('pace'),
      indoor: $('indoor').checked,
      homeOut: numVal('homeOut'),
      awayOut: numVal('awayOut'),
      spread: numVal('spread'),
      total: numVal('total'),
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
      winner: { side: currentLean.winner.side, confidence: currentLean.winner.confidence },
      spread: { side: currentLean.spread.side, confidence: currentLean.spread.confidence },
      total: { side: currentLean.total.side, confidence: currentLean.total.confidence },
      winnerResult: null,
      spreadResult: null,
      totalResult: null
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
      var n = document.createElement('div');
      n.className = 'n';
      n.textContent = stat.picks ? stat.correct + ' of ' + stat.picks + ' right' : 'No results yet';
      box.appendChild(k); box.appendChild(v); box.appendChild(n);
      accGrid.appendChild(box);
    });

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

  function clearAll() {
    if (!read().length) return;
    write([]);
    renderRecord();
    toast('Prediction record cleared.');
  }

  $('getLean').addEventListener('click', buildLean);
  $('savePred').addEventListener('click', savePrediction);
  $('clearPreds').addEventListener('click', clearAll);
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
