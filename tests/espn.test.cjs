'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { join } = require('path');
const { readFileSync } = require('fs');

function loadEspn() {
  const code = readFileSync(join(__dirname, '..', 'src', 'espn.js'), 'utf8');
  const sandbox = { window: {} };
  const fn = new Function('window', code + '\nreturn window.espn;');
  return fn(sandbox.window);
}

function team(name, stats) {
  return { team: { displayName: name }, stats: stats };
}

// Synthetic standings payload in the real web.api.espn.com shape.
function standingsData(extraTeams) {
  const seahawks = team('Seattle Seahawks', [
    { name: 'overall', displayValue: '6-5' }, { name: 'Home', displayValue: '4-2' },
    { name: 'Road', displayValue: '2-3' }, { name: 'wins', displayValue: '6' },
    { name: 'losses', displayValue: '5' }, { name: 'ties', displayValue: '0' },
    { name: 'pointsFor', displayValue: '250' }
  ]);
  const cowboys = team('Dallas Cowboys', [
    { name: 'overall', displayValue: '5-7' }, { name: 'Home', displayValue: '2-5' },
    { name: 'Road', displayValue: '3-2' }, { name: 'wins', displayValue: '5' },
    { name: 'losses', displayValue: '7' }, { name: 'ties', displayValue: '0' },
    { name: 'pointsFor', displayValue: '210' }
  ]);
  const payload = { children: [{ name: 'AFC', standings: { entries: [seahawks, cowboys] } }] };
  if (extraTeams && extraTeams.length) payload.children[0].standings.entries.push(...extraTeams);
  return payload;
}

test('buildAutofill extracts overall, home/road splits, and points per game', () => {
  const espn = loadEspn();
  const out = espn.buildAutofill('Seattle Seahawks', 'Dallas Cowboys', standingsData());
  assert.equal(out.found, true);
  assert.equal(out.homeRecord, '6-5');
  assert.equal(out.awayRecord, '5-7');
  assert.equal(out.homeHomeRec, '4-2');
  assert.equal(out.awayRoadRec, '3-2');
  assert.equal(out.homePPG, 22.7); // 250 / 11
  assert.equal(out.awayPPG, 17.5); // 210 / 12
});

test('team lookup is order- and case-insensitive', () => {
  const espn = loadEspn();
  const out1 = espn.buildAutofill('Dallas Cowboys', 'Seattle Seahawks', standingsData());
  const out2 = espn.buildAutofill('dallas cowboys', 'seattle seahawks', standingsData());
  assert.equal(out1.homeRecord, '5-7');
  assert.equal(out1.awayRecord, '6-5');
  assert.equal(out2.homeRecord, '5-7');
});

test('buildAutofill reports not found when either team is absent', () => {
  const espn = loadEspn();
  assert.equal(espn.buildAutofill('New York Giants', 'Dallas Cowboys', standingsData()).found, false);
  assert.equal(espn.buildAutofill('Seattle Seahawks', 'New York Giants', standingsData()).found, false);
});

test('a team entry missing stats yields null fields but is still found', () => {
  const espn = loadEspn();
  const degraded = standingsData([team('New York Giants', [])]);
  const out = espn.buildAutofill('New York Giants', 'Seattle Seahawks', degraded);
  assert.equal(out.found, true);
  assert.equal(out.homeRecord, null);
  assert.equal(out.homePPG, null);
  assert.equal(out.awayRecord, '6-5');
});

test('sportsLeagues maps supported sports to ESPN slugs and skips soccer', () => {
  const espn = loadEspn();
  assert.equal(espn.sportsLeagues.NFL, 'football/nfl');
  assert.equal(espn.sportsLeagues.NBA, 'basketball/nba');
  assert.equal(espn.sportsLeagues.NHL, 'hockey/nhl');
  assert.equal(espn.sportsLeagues.WNBA, 'basketball/wnba');
  assert.equal(espn.sportsLeagues.MLB, 'baseball/mlb');
  assert.equal(espn.sportsLeagues.CFB, 'football/college-football');
  assert.equal(espn.sportsLeagues.CBB, 'basketball/mens-college-basketball');
  assert.equal(espn.sportsLeagues.Soccer, undefined);
});

test('autofill rejects for unsupported sports before fetching', async () => {
  const espn = loadEspn();
  await assert.rejects(() => espn.autofill('Soccer', 'A', 'B'), /for now/);
});
