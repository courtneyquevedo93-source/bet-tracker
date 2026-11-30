const test = require('node:test');
const assert = require('node:assert/strict');
const { GameContext, InjuryReport, consecutiveGames, homeAdvantage, travelFatigue, matchupSummary, weatherImpact } = require('../src/game-context.js');

test('home team and rest days', () => {
  const ctx = GameContext.create('football', {
    date: '2026-01-01',
    homeTeam: 'Team A',
    awayTeam: 'Team B',
    homeRestDays: 7,
    awayRestDays: 3
  });
  assert.equal(ctx.sport, 'football');
  assert.equal(ctx.homeTeam, 'Team A');
  assert.equal(ctx.awayTeam, 'Team B');
  assert.deepEqual(homeAdvantage(ctx), { homeAdvantage: true, homeRestAdvantage: 4 });
});

test('away team on road trip', () => {
  const ctx = GameContext.create('football', {
    date: '2026-01-01',
    homeTeam: 'Team A',
    awayTeam: 'Team B',
    awayConsecutiveRoadGames: 3
  });
  assert.deepEqual(travelFatigue(ctx), { awayFatigue: true, awayConsecutiveRoadGames: 3, homeAdvantage: true });
});

test('consecutive games calculation', () => {
  const games = [
    { date: '2026-01-01', team: 'Team A', location: 'home' },
    { date: '2026-01-04', team: 'Team A', location: 'away' },
    { date: '2026-01-08', team: 'Team A', location: 'home' }
  ];
  assert.equal(consecutiveGames(games, 'Team A', '2026-01-08'), 3);
  assert.equal(consecutiveGames(games, 'Team A', '2026-01-01'), 1);
});

test('injury report classification', () => {
  const report = InjuryReport.create('Team A', [
    { player: 'Q1', status: 'Out', position: 'QB' },
    { player: 'WR2', status: 'Questionable', position: 'WR' }
  ]);
  assert.equal(report.team, 'Team A');
  assert.equal(report.outCount, 1);
  assert.equal(report.questionableCount, 1);
  assert.equal(report.criticalOut, true);
});

test('matchup history summary', () => {
  const history = [
    { date: '2025-09-01', winner: 'Team A', loser: 'Team B', scoreA: 24, scoreB: 21 },
    { date: '2025-11-15', winner: 'Team B', loser: 'Team A', scoreA: 17, scoreB: 20 },
    { date: '2026-01-01', winner: 'Team A', loser: 'Team B', scoreA: 31, scoreB: 14 }
  ];
  const summary = matchupSummary('Team A', 'Team B', history);
  assert.equal(summary.totalGames, 3);
  assert.equal(summary.teamAWins, 2);
  assert.equal(summary.teamBWins, 1);
  assert.equal(summary.avgMargin, 8);
});

test('weather impact for football', () => {
  const ctx = GameContext.create('football', {
    date: '2026-01-01',
    homeTeam: 'Team A',
    awayTeam: 'Team B',
    weather: { temperature: 32, precipitation: 'rain', windMph: 20 }
  });
  const impact = weatherImpact(ctx);
  assert.equal(impact.sport, 'football');
  assert.equal(impact.windy, true);
  assert.equal(impact.cold, true);
});

test('invalid sport is rejected', () => {
  assert.throws(() => GameContext.create('cricket', {}), /sport/i);
});
