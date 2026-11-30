const test = require('node:test');
const assert = require('node:assert/strict');
const { g } = require('../src/sports/nfl.js');

test('a valid game entry stores both teams and venue', () => {
  const game = g.addGame({
    season: 2025, week: 7, date: '2025-10-21',
    homeTeam: 'Kansas City', awayTeam: 'Buffalo',
    venue: 'GEHA Field',
    homeRest: 5, awayRest: 7, homeConsecutive: 1, awayConsecutive: 2,
    weather: 'Partly cloudy, 55F',
    injuriesHome: 'CB3 OUT', injuriesAway: '',
    spreadHome: -3, total: 51.5,
    moneylineWinner: 'H', spreadResult: 'H', totalResult: 'O'
  });
  assert.equal(game.homeTeam, 'Kansas City');
  assert.equal(game.awayTeam, 'Buffalo');
  assert.equal(game.venue, 'GEHA Field');
  assert.equal(game.spreadHome, -3);
  assert.equal(game.total, 51.5);
});

test('invalid game rows are rejected with a reason', () => {
  assert.match(g.validateGame({ homeTeam: '', awayTeam: 'Buffalo' }), /home team/i);
  assert.match(g.validateGame({ homeTeam: 'KC', awayTeam: '', homeRest: 0 }), /away team/i);
  assert.match(g.validateGame({ homeTeam: 'KC', awayTeam: 'Buf', season: 0 }), /season/i);
  assert.match(g.validateGame({
    homeTeam: 'KC', awayTeam: 'Buf', season: 2025, week: 1,
    homeRest: -1, awayRest: 0, spreadHome: -3, total: 47
  }), /rest/i);
});

test('analysis: counts wins, covers, and overs across games', () => {
  const games = [
    { season: 2025, week: 1, homeTeam: 'KC', awayTeam: 'Buf', spreadHome: -3,
      total: 45.5, moneylineWinner: 'H', spreadResult: 'H', totalResult: 'O' },
    { season: 2025, week: 2, homeTeam: 'NYJ', awayTeam: 'NE', spreadHome: 2.5,
      total: 38, moneylineWinner: 'A', spreadResult: 'A', totalResult: 'U' }
  ];
  const r = g.record(games);
  assert.equal(r.homeWins, 1);
  assert.equal(r.awayWins, 1);
  assert.equal(r.homeCovers, 1);
  assert.equal(r.awayCovers, 1);
  assert.equal(r.overs, 1);
  assert.equal(r.unders, 1);
  assert.equal(r.totalGames, 2);
});
