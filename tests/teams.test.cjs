const test = require('node:test');
const assert = require('node:assert/strict');
const { TEAMS, lookup, LEAGUES } = require('../src/sports/teams.js');

test('league roster sizes are complete', () => {
  assert.equal(TEAMS.NBA.length, 30);
  assert.equal(TEAMS.NHL.length, 32);
  assert.equal(TEAMS.WNBA.length, 12);
  assert.equal(TEAMS.MLB.length, 30);
  assert.equal(TEAMS.MLS.length, 30);
});

test('NBA lookups resolve by nickname and full name', () => {
  assert.equal(lookup('NBA', 'Lakers').stadium, 'Crypto.com Arena');
  assert.equal(lookup('NBA', 'Boston Celtics').stadium, 'TD Garden');
});

test('NHL lookups resolve, including shared-arena teams', () => {
  assert.equal(lookup('NHL', 'Rangers').stadium, 'Madison Square Garden');
  assert.equal(lookup('NHL', 'Maple Leafs').stadium, 'Scotiabank Arena');
  assert.equal(lookup('NHL', 'Kings').stadium, 'Crypto.com Arena');
});

test('WNBA and MLB resolve', () => {
  assert.equal(lookup('WNBA', 'Las Vegas Aces').stadium, 'Michelob ULTRA Arena');
  assert.equal(lookup('MLB', 'Yankees').stadium, 'Yankee Stadium');
  assert.equal(lookup('MLB', 'Dodgers').stadium, 'Dodger Stadium');
});

test('soccer (MLS) resolves', () => {
  assert.equal(lookup('Soccer', 'Inter Miami').stadium, 'Chase Stadium');
});

test('college lists cover the 2026 Power Four + Group of Six + Notre Dame + hoops mid-majors', () => {
  // ND is FBS-independent: in ACC basketball but NOT ACC football.
  assert.equal(TEAMS.CFB.length, 137); // football only (67 P4 + 69 G6 + ND)
  assert.equal(TEAMS.CBB.length, 171); // 137 + 34 basketball-only mid-majors
});

test('Notre Dame is in both, independent for football and ACC for basketball', () => {
  assert.equal(lookup('CFB', 'Notre Dame').stadium, 'Notre Dame Stadium');
  assert.equal(lookup('CFB', 'Notre Dame').conference, 'Independent');
  assert.equal(lookup('CBB', 'Notre Dame').stadium, 'Purcell Pavilion');
  assert.equal(lookup('CBB', 'Notre Dame').conference, 'ACC');
});

test('college venues are sport-specific (football stadium vs basketball arena)', () => {
  assert.equal(lookup('CFB', 'Alabama').stadium, 'Bryant\u2013Denny Stadium');
  assert.equal(lookup('CBB', 'Alabama').stadium, 'Coleman Coliseum');
  assert.equal(lookup('CFB', 'Ohio State').stadium, 'Ohio Stadium');
  assert.equal(lookup('CBB', 'Kansas').stadium, 'Allen Fieldhouse');
  assert.equal(lookup('CFB', 'Boise State').stadium, 'Albertsons Stadium');
  assert.equal(lookup('CBB', 'Boise State').stadium, 'ExtraMile Arena');
  assert.equal(lookup('CFB', 'Memphis').stadium, 'Simmons Bank Liberty Stadium');
  assert.equal(lookup('CBB', 'Duke').stadium, 'Cameron Indoor Stadium');
});

test('every college school carries a conference', () => {
  const confs = (list) => [...new Set(list.map((team) => team.conference))].sort();
  assert.deepEqual(confs(TEAMS.CFB), ['AAC', 'ACC', 'Big 12', 'Big Ten', 'C-USA', 'Independent', 'MAC', 'Mountain West', 'Pac-12', 'SEC', 'Sun Belt']);
  assert.deepEqual(confs(TEAMS.CBB), ['A-10', 'AAC', 'ACC', 'Big 12', 'Big Sky', 'Big Ten', 'Big West', 'C-USA', 'CAA', 'Horizon', 'MAC', 'MVC', 'Mountain West', 'Pac-12', 'SEC', 'Summit', 'Sun Belt', 'WAC', 'WCC']);
});

test('2026 Group of Six rosters by conference (football)', () => {
  const n = (league, conf) => TEAMS[league].filter((team) => team.conference === conf).length;
  assert.equal(n('CFB', 'AAC'), 14); assert.equal(n('CFB', 'C-USA'), 10);
  assert.equal(n('CFB', 'MAC'), 13); assert.equal(n('CFB', 'Mountain West'), 10);
  assert.equal(n('CFB', 'Pac-12'), 8); assert.equal(n('CFB', 'Sun Belt'), 14);
});

test('every Group of Six football school also has a basketball entry', () => {
  for (const team of TEAMS.CFB) {
    if (team.conference === 'Independent') continue;
    assert.ok(TEAMS.CBB.some((basketball) => basketball.city === team.city), team.city);
  }
});

test('basketball mid-majors (CBB-only) are present', () => {
  assert.equal(lookup('CBB', 'VCU').stadium, 'Stuart C. Siegel Center');
  assert.equal(lookup('CBB', 'Dayton').stadium, 'UD Arena');
  assert.equal(lookup('CBB', 'Saint Mary\u2019s').stadium, 'University Credit Union Pavilion');
  assert.equal(lookup('CBB', 'Wichita State').stadium, 'Charles Koch Arena');
  assert.equal(lookup('CBB', 'Gonzaga').conference, 'Pac-12');
  assert.equal(lookup('CBB', 'Gonzaga').stadium, 'McCarthey Athletic Center');
  assert.equal(lookup('CBB', 'Oakland').stadium, 'OU Credit Union O\u2019rena');
});

test('2026 Power Four rosters by conference', () => {
  const n = (league, conf) => TEAMS[league].filter((team) => team.conference === conf).length;
  assert.equal(n('CFB', 'ACC'), 17); // ND independent in football
  assert.equal(n('CBB', 'ACC'), 18);
  assert.equal(n('CFB', 'Big Ten'), 18); assert.equal(n('CBB', 'Big Ten'), 18);
  assert.equal(n('CFB', 'Big 12'), 16); assert.equal(n('CBB', 'Big 12'), 16);
  assert.equal(n('CFB', 'SEC'), 16); assert.equal(n('CBB', 'SEC'), 16);
});

test('unknown team or league returns null', () => {
  assert.equal(lookup('NBA', 'No Such Team'), null);
  assert.equal(lookup('', 'Chiefs'), null);
});

test('stadium lists are unique within each league', () => {
  // NFL excluded: Giants/Jets share MetLife, Rams/Chargers share SoFi on purpose.
  for (const league of LEAGUES.filter((league) => league !== 'NFL')) {
    const list = TEAMS[league];
    const stadiums = list.map((team) => team.stadium);
    assert.equal(new Set(stadiums).size, stadiums.length, league);
  }
});
