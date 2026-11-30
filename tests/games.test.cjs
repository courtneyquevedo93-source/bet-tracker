const test = require('node:test');
const assert = require('node:assert/strict');
const { g } = require('../src/sports/games.js');

test('a valid NFL game entry stores teams, sport, and venue', () => {
  const game = g.addGame({
    sport: 'NFL', season: 2025, week: 6, date: '2025-10-12',
    homeTeam: 'Kansas City', awayTeam: 'Buffalo', venue: 'GEHA Field',
    homeRest: 6, awayRest: 7, homeConsecutive: 1, awayConsecutive: 1,
    weather: 'Partly cloudy, 57F',
    injuriesHome: 'CB OUT', injuriesAway: 'OLB doubtful',
    spreadHome: -3.5, total: 50.5,
    moneylineWinner: 'H', spreadResult: 'H', totalResult: 'O'
  });
  assert.equal(game.sport, 'NFL');
  assert.equal(game.homeTeam, 'Kansas City');
  assert.equal(game.awayTeam, 'Buffalo');
  assert.equal(game.venue, 'GEHA Field');
});

test('an MLB entry captures starting pitchers and bullpen context', () => {
  const game = g.addGame({
    sport: 'MLB', season: 2025, date: '2025-06-01',
    homeTeam: 'Dodgers', awayTeam: 'Yankees',
    homeRest: 1, awayRest: 1, spreadHome: -1.5, total: 8.5,
    pitcherHome: 'Yamamoto', pitcherAway: 'Cole',
    bullpenHome: 'Rested', bullpenAway: 'Overused last 3 games',
    moneylineWinner: 'H', spreadResult: 'H', totalResult: 'O'
  });
  assert.equal(game.pitcherHome, 'Yamamoto');
  assert.equal(game.pitcherAway, 'Cole');
  assert.equal(game.bullpenHome, 'Rested');
});

test('an NHL entry captures the starting goalies', () => {
  const game = g.addGame({
    sport: 'NHL', season: 2025, week: 14,
    homeTeam: 'Rangers', awayTeam: 'Maple Leafs',
    homeRest: 2, awayRest: 3, spreadHome: 0, total: 6,
    goalieHome: 'Shesterkin', goalieAway: 'Stolarz',
    moneylineWinner: 'H', spreadResult: 'A', totalResult: 'U'
  });
  assert.equal(game.goalieHome, 'Shesterkin');
  assert.equal(game.goalieAway, 'Stolarz');
});

test('a soccer entry captures expected goals for each side', () => {
  const game = g.addGame({
    sport: 'Soccer', season: 2025, week: 20,
    homeTeam: 'Liverpool', awayTeam: 'Arsenal',
    homeRest: 5, awayRest: 6, spreadHome: -0.5, total: 2.5,
    xgHome: 1.9, xgAway: 1.2,
    moneylineWinner: 'H', spreadResult: 'H', totalResult: 'U'
  });
  assert.equal(game.xgHome, 1.9);
  assert.equal(game.xgAway, 1.2);
});

test('invalid game rows are rejected with a reason', () => {
  assert.match(g.validateGame({ sport: 'NFL', awayTeam: 'BUF' }), /home team/i);
  assert.match(g.validateGame({ sport: 'NFL', homeTeam: 'KC', awayTeam: 'BUF', season: 0 }), /season/i);
  assert.match(g.validateGame({ sport: 'Hockey', homeTeam: 'KC', awayTeam: 'BUF' }), /sport/i);
  assert.match(g.validateGame({ sport: 'NFL', homeTeam: 'KC', awayTeam: 'BUF', season: 2025, week: 1, homeRest: -1 }), /rest/i);
  assert.match(g.validateGame({ sport: 'NFL', homeTeam: 'KC', awayTeam: 'BUF', season: 2025, week: 1, moneylineWinner: 'X' }), /winner/i);
});

test('analysis counts wins, covers, and overs across sports', () => {
  const games = [
    { sport: 'NFL', season: 2025, week: 1, homeTeam: 'KC', awayTeam: 'Buf', spreadHome: -3, total: 45.5, moneylineWinner: 'H', spreadResult: 'H', totalResult: 'O' },
    { sport: 'MLB', season: 2025, homeTeam: 'LAD', awayTeam: 'NYY', spreadHome: 1.5, total: 8, moneylineWinner: 'A', spreadResult: 'A', totalResult: 'U' },
    { sport: 'Soccer', season: 2025, homeTeam: 'LIV', awayTeam: 'ARS', spreadHome: -0.5, total: 2.5, moneylineWinner: 'H', spreadResult: 'P', totalResult: 'O' }
  ];
  const r = g.record(games);
  assert.equal(r.totalGames, 3);
  assert.equal(r.homeWins, 2);
  assert.equal(r.awayWins, 1);
  assert.equal(r.homeCovers, 1);
  assert.equal(r.awayCovers, 1);
  assert.equal(r.overs, 2);
  assert.equal(r.unders, 1);
});
