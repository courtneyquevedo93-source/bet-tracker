const test = require('node:test');
const assert = require('node:assert/strict');
const { settleBet, summarizeBets, validateBet, summarizeGames, headToHead, validateGame, summarizePicks, findGame, gameLabel, summarizeLinked } = require('../src/ledger.js');

test('a winning decimal-odds bet returns stake plus net winnings', () => {
  assert.deepEqual(settleBet({ stake: 10, odds: 2.5, status: 'won' }), {
    profit: 15,
    returned: 25,
    settled: true
  });
});

test('a losing bet records the stake as a loss', () => {
  assert.deepEqual(settleBet({ stake: 10, odds: 2.5, status: 'lost' }), {
    profit: -10,
    returned: 0,
    settled: true
  });
});

test('a push returns the stake without profit', () => {
  assert.deepEqual(settleBet({ stake: 12.34, odds: 2, status: 'push' }), {
    profit: 0,
    returned: 12.34,
    settled: true
  });
});

test('pending bets are excluded from settled profit and ROI', () => {
  const summary = summarizeBets([
    { stake: 10, odds: 2, status: 'won' },
    { stake: 5, odds: 3, status: 'pending' }
  ]);
  assert.equal(summary.profit, 10);
  assert.equal(summary.openStake, 5);
  assert.equal(summary.settledStake, 10);
  assert.equal(summary.roi, 100);
});

test('invalid stake and decimal odds are rejected', () => {
  assert.match(validateBet({ event: 'Match', stake: 0, odds: 2 }), /stake/i);
  assert.match(validateBet({ event: 'Match', stake: 5, odds: 1 }), /odds/i);
  assert.equal(validateBet({ event: 'Match', stake: 5, odds: 2 }), null);
});

test('game summaries count home and away wins and average total points', () => {
  const summary = summarizeGames([
    { homeTeam: 'A', awayTeam: 'B', homeScore: 21, awayScore: 14 },
    { homeTeam: 'B', awayTeam: 'A', homeScore: 10, awayScore: 17 },
    { homeTeam: 'A', awayTeam: 'C', homeScore: 7, awayScore: 14 }
  ]);
  assert.deepEqual(summary, { games: 3, homeWins: 1, awayWins: 2, ties: 0, avgTotal: 27.7 });
});

test('matchup history is independent of home and away order', () => {
  const history = headToHead([
    { homeTeam: 'Team A', awayTeam: 'Team B', homeScore: 21, awayScore: 14 },
    { homeTeam: 'Team B', awayTeam: 'Team A', homeScore: 10, awayScore: 17 }
  ], 'Team A', 'Team B');
  assert.deepEqual(history, { games: 2, teamAWins: 2, teamBWins: 0, ties: 0 });
});

test('game records require teams, a date, and final scores', () => {
  assert.match(validateGame({ homeTeam: 'A', awayTeam: 'B', date: '2026-01-01' }), /score/i);
  assert.equal(validateGame({ homeTeam: 'A', awayTeam: 'B', date: '2026-01-01', homeScore: 17, awayScore: 10 }), null);
});

test('pick accuracy compares recorded picks with decisive final scores', () => {
  assert.deepEqual(summarizePicks([
    { homeScore: 24, awayScore: 17, myLean: 'home' },
    { homeScore: 14, awayScore: 17, myLean: 'home' },
    { homeScore: 10, awayScore: 10, myLean: 'away' }
  ]), { picks: 2, correct: 1, accuracy: 50 });
});

test('findGame matches a game by id and returns null when missing', () => {
  const games = [{ id: 'g1', sport: 'NFL', homeTeam: 'Chiefs', awayTeam: 'Cowboys' }];
  assert.equal(findGame(games, 'g1').homeTeam, 'Chiefs');
  assert.equal(findGame(games, 'nope'), null);
  assert.equal(findGame(games, ''), null);
  assert.equal(findGame(games, null), null);
});

test('gameLabel formats sport, matchup, week, and season of a game', () => {
  assert.equal(
    gameLabel({ sport: 'NFL', homeTeam: 'Chiefs', awayTeam: 'Cowboys', week: 12, season: 2026 }),
    'NFL · Chiefs v Cowboys · W12 2026'
  );
  assert.equal(gameLabel(null), '');
  assert.equal(gameLabel({ homeTeam: 'A', awayTeam: 'B' }), 'A v B');
});

test('summarizeLinked totals profit only for settled bets tied to a real game', () => {
  const games = [{ id: 'g1', sport: 'NFL' }, { id: 'g2', sport: 'NBA' }];
  const bets = [
    { gameId: 'g1', stake: 10, odds: 2.5, status: 'won' },
    { gameId: 'g2', stake: 5, odds: 3, status: 'lost' },
    { gameId: 'g1', stake: 20, odds: 2, status: 'pending' },
    { gameId: 'ghost', stake: 50, odds: 2, status: 'won' },
    { stake: 9, odds: 2, status: 'won' }
  ];
  assert.deepEqual(summarizeLinked(bets, games), { bets: 3, stake: 35, profit: 10, roi: 66.67 });
});
