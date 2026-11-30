const test = require('node:test');
const assert = require('node:assert/strict');
const { g } = require('../src/sports/games.js');

const FIXTURES = [
  { season: 2025, week: 1, homeTeam: 'A', awayTeam: 'B', homeRest: 7, awayRest: 2, spreadHome: -3, moneylineWinner: 'H', spreadResult: 'H', totalResult: 'O' },
  { season: 2025, week: 2, homeTeam: 'C', awayTeam: 'D', homeRest: 4, awayRest: 7, spreadHome: 2.5, moneylineWinner: 'A', spreadResult: 'A', totalResult: 'U' },
  { season: 2025, week: 3, homeTeam: 'E', awayTeam: 'F', homeRest: 5, awayRest: 5, spreadHome: 0, moneylineWinner: 'H', spreadResult: 'P', totalResult: 'U' }
];

test('rest buckets group by who has the rest advantage', () => {
  const byRest = g.analyzePatterns(FIXTURES).byRest;
  const home = byRest.find((b) => b.bucket === 'Home more rest');
  const away = byRest.find((b) => b.bucket === 'Away more rest');
  const even = byRest.find((b) => b.bucket === 'Even rest');
  assert.equal(home.count, 1);
  assert.equal(home.homeWinRate, 100);
  assert.equal(home.homeCoverRate, 100);
  assert.equal(home.overRate, 100);
  assert.equal(away.count, 1);
  assert.equal(away.homeWinRate, 0);
  assert.equal(even.count, 1);
  assert.equal(even.homeCoverRate, 0);
});

test('favorite buckets use the home spread sign', () => {
  const byFavorite = g.analyzePatterns(FIXTURES).byFavorite;
  const favored = byFavorite.find((b) => b.bucket === 'Home favored');
  const dog = byFavorite.find((b) => b.bucket === 'Home dog');
  const even = byFavorite.find((b) => b.bucket === 'Pick / even');
  assert.equal(favored.count, 1);
  assert.equal(favored.homeCoverRate, 100);
  assert.equal(dog.count, 1);
  assert.equal(dog.homeWinRate, 0);
  assert.equal(even.count, 1);
  assert.equal(even.homeCoverRate, 0);
});

test('empty buckets are omitted and totals are included', () => {
  const analysis = g.analyzePatterns(FIXTURES);
  assert.equal(analysis.totalGames, 3);
  assert.equal(analysis.byRest.length, 3);
  assert.equal(analysis.byFavorite.length, 3);
  const emptyAnalysis = g.analyzePatterns([]);
  assert.equal(emptyAnalysis.totalGames, 0);
  assert.equal(emptyAnalysis.byRest.length, 0);
  assert.equal(emptyAnalysis.byFavorite.length, 0);
});
