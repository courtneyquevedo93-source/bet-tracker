const test = require('node:test');
const assert = require('node:assert/strict');
const { parseRecord, getLean, summarizePredictions, stakeUnits } = require('../src/predict.js');

test('a clearly better record leans to that team with high confidence', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '6-0', awayRecord: '0-6' });
  assert.equal(lean.winner.side, 'home');
  assert.equal(lean.winner.confidence, 'high');
  assert.ok(lean.winner.reasons.some((r) => /record/i.test(r)));
});

test('an away team with the better record leans away', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '1-5', awayRecord: '5-1' });
  assert.equal(lean.winner.side, 'away');
});

test('equal records still lean home on home-field advantage, low confidence', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '3-3', awayRecord: '3-3' });
  assert.equal(lean.winner.side, 'home');
  assert.equal(lean.winner.confidence, 'low');
  assert.ok(lean.winner.reasons.some((r) => /home/i.test(r)));
});

test('a rest advantage of two or more days leans to the rested team', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '3-3', awayRecord: '3-3', homeRest: 0, awayRest: 7 });
  assert.equal(lean.winner.side, 'away');
  assert.ok(lean.winner.reasons.some((r) => /rest/i.test(r)));
});

test('key injuries lean against the banged-up team', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '3-3', awayRecord: '3-3', homeOut: 4, awayOut: 0 });
  assert.equal(lean.winner.side, 'away');
  assert.ok(lean.winner.reasons.some((r) => /injur/i.test(r)));
});

test('a single key injury outweighs the home-field bump', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '3-3', awayRecord: '3-3', homeOut: 1, awayOut: 0 });
  assert.equal(lean.winner.side, 'away');
});

test('recent form leans to the hotter team', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '3-3', awayRecord: '3-3', homeForm: '1-4', awayForm: '4-1' });
  assert.equal(lean.winner.side, 'away');
  assert.ok(lean.winner.reasons.some((r) => /form/i.test(r)));
});

test('a fast-paced game leans over', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', pace: 'fast' });
  assert.equal(lean.total.side, 'over');
  assert.ok(lean.total.reasons.some((r) => /pace/i.test(r)));
});

test('a slow-paced game leans under', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', pace: 'slow' });
  assert.equal(lean.total.side, 'under');
});

test('home/away splits override the overall record for this game', () => {
  const lean = getLean({
    homeTeam: 'A', awayTeam: 'B',
    homeRecord: '1-5', awayRecord: '5-1',
    homeHomeRec: '5-1', awayRoadRec: '1-5'
  });
  assert.equal(lean.winner.side, 'home');
  assert.ok(lean.winner.reasons.some((r) => /at home/i.test(r)));
  assert.ok(lean.winner.reasons.some((r) => /on the road/i.test(r)));
});

test('combined scoring above the total line leans over', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homePPG: 30, awayPPG: 25, total: 48.5 });
  assert.equal(lean.total.side, 'over');
  assert.ok(lean.total.reasons.some((r) => /scoring/i.test(r)));
});

test('combined scoring below the total line leans under', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homePPG: 18, awayPPG: 20, total: 48.5 });
  assert.equal(lean.total.side, 'under');
});

test('combined scoring near the line stays even', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homePPG: 24, awayPPG: 25, total: 48.5 });
  assert.equal(lean.total.side, 'even');
});

test('scoring averages lean over against the sport average when no line is set', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', sport: 'NFL', homePPG: 30, awayPPG: 25 });
  assert.equal(lean.total.side, 'over');
});

test('missing scoring averages produce no scoring reason', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', total: 48.5 });
  assert.ok(!lean.total.reasons.some((r) => /scoring/i.test(r)));
});

test('wind of 15 mph or more leans under', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', wind: 20, indoor: false });
  assert.equal(lean.total.side, 'under');
  assert.ok(lean.total.reasons.some((r) => /wind/i.test(r)));
});

test('cold weather leans under', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', temp: 30, indoor: false });
  assert.equal(lean.total.side, 'under');
});

test('rain leans under', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', precip: 'rain', indoor: false });
  assert.equal(lean.total.side, 'under');
});

test('an indoor venue neutralizes weather factors', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', wind: 30, temp: 20, precip: 'snow', indoor: true });
  assert.equal(lean.total.side, 'even');
  assert.equal(lean.total.confidence, 'low');
});

test('high altitude leans over', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', altitude: 5280, indoor: false });
  assert.equal(lean.total.side, 'over');
  assert.ok(lean.total.reasons.some((r) => /altitude/i.test(r)));
});

test('no weather or venue factors means no lean on the total', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B' });
  assert.equal(lean.total.side, 'even');
  assert.equal(lean.total.confidence, 'low');
});

test('an empty temperature field does not count as freezing', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', temp: '', indoor: false });
  assert.equal(lean.total.side, 'even');
  assert.ok(!lean.total.reasons.some((r) => /cold|°F/.test(r)));
});

test('an empty spread field does not echo a line', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '6-0', awayRecord: '0-6', spread: '' });
  assert.ok(!lean.spread.reasons.some((r) => /^Line:/.test(r)));
});

test('an empty total field does not echo a line', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', wind: 25, indoor: false, total: '' });
  assert.ok(!lean.total.reasons.some((r) => /^Line:/.test(r)));
});

test('the spread lean follows the winner lean when no line is given', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '6-0', awayRecord: '0-6' });
  assert.equal(lean.spread.side, 'home');
});

test('a spread line is echoed in the spread reasons', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', homeRecord: '6-0', awayRecord: '0-6', spread: -7.5 });
  assert.equal(lean.spread.side, 'home');
  assert.ok(lean.spread.reasons.some((r) => /7\.5/.test(r)));
});

test('a total line is echoed in the total reasons', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', wind: 25, indoor: false, total: 48.5 });
  assert.equal(lean.total.side, 'under');
  assert.ok(lean.total.reasons.some((r) => /48\.5/.test(r)));
});

test('strong agreement across factors raises confidence', () => {
  const lean = getLean({
    homeTeam: 'A', awayTeam: 'B',
    homeRecord: '6-0', awayRecord: '0-6',
    homeRest: 7, awayRest: 0,
    homeOut: 0, awayOut: 5
  });
  assert.equal(lean.winner.confidence, 'high');
});

test('parseRecord handles dash strings, objects, and garbage', () => {
  assert.deepEqual(parseRecord('6-3'), { w: 6, l: 3 });
  assert.deepEqual(parseRecord({ w: 6, l: 3 }), { w: 6, l: 3 });
  assert.equal(parseRecord(''), null);
  assert.equal(parseRecord('abc'), null);
  assert.equal(parseRecord(null), null);
});

test('summarizePredictions counts picks and accuracy per market', () => {
  const summary = summarizePredictions([
    { winner: { side: 'home' }, winnerResult: 'home' },
    { winner: { side: 'home' }, winnerResult: 'away' },
    { winner: { side: 'away' }, winnerResult: 'away' },
    { winner: { side: 'home' }, winnerResult: null }
  ]);
  assert.equal(summary.winner.picks, 3);
  assert.equal(summary.winner.correct, 2);
  assert.equal(summary.winner.accuracy, 66.7);
});

function pred(overrides) {
  return Object.assign({
    sport: 'NFL',
    winner: { side: 'home', confidence: 'medium' },
    spread: { side: 'home', confidence: 'medium' },
    total: { side: 'over', confidence: 'medium' },
    winnerResult: null,
    spreadResult: null,
    totalResult: null,
    factors: [],
    action: null
  }, overrides);
}

test('getLean reports which factors were active', () => {
  const lean = getLean({
    homeTeam: 'A', awayTeam: 'B',
    homeRecord: '6-0', awayRecord: '0-6',
    homeOut: 2, awayOut: 0,
    wind: 20, indoor: false,
    pace: 'fast',
    homePPG: 30, awayPPG: 25, total: 48.5
  });
  assert.ok(lean.factors.includes('record'));
  assert.ok(lean.factors.includes('home'));
  assert.ok(lean.factors.includes('injuries'));
  assert.ok(lean.factors.includes('weather'));
  assert.ok(lean.factors.includes('pace'));
  assert.ok(lean.factors.includes('scoring'));
});

test('a bare input only reports the home-field factor', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B' });
  assert.deepEqual(lean.factors, ['home']);
});

test('summarizePredictions breaks accuracy down by sport', () => {
  const summary = summarizePredictions([
    pred({ sport: 'NFL', winner: { side: 'home' }, winnerResult: 'home' }),
    pred({ sport: 'NFL', winner: { side: 'home' }, winnerResult: 'away' }),
    pred({ sport: 'NBA', winner: { side: 'away' }, winnerResult: 'away' })
  ]);
  assert.equal(summary.bySport.NFL.winner.picks, 2);
  assert.equal(summary.bySport.NFL.winner.accuracy, 50);
  assert.equal(summary.bySport.NBA.winner.picks, 1);
  assert.equal(summary.bySport.NBA.winner.accuracy, 100);
});

test('summarizePredictions buckets accuracy by confidence', () => {
  const summary = summarizePredictions([
    pred({ winner: { side: 'home', confidence: 'high' }, winnerResult: 'home' }),
    pred({ winner: { side: 'home', confidence: 'high' }, winnerResult: 'away' }),
    pred({ winner: { side: 'away', confidence: 'low' }, winnerResult: 'away' })
  ]);
  assert.equal(summary.byConfidence.winner.high.picks, 2);
  assert.equal(summary.byConfidence.winner.high.accuracy, 50);
  assert.equal(summary.byConfidence.winner.low.picks, 1);
  assert.equal(summary.byConfidence.winner.low.accuracy, 100);
});

test('summarizePredictions attributes results to the factors that were active', () => {
  const summary = summarizePredictions([
    pred({ factors: ['injuries', 'home'], winner: { side: 'home' }, winnerResult: 'home' }),
    pred({ factors: ['injuries'], winner: { side: 'home' }, winnerResult: 'away' }),
    pred({ factors: ['weather'], total: { side: 'under' }, totalResult: 'under' })
  ]);
  assert.equal(summary.byFactor.injuries.picks, 2);
  assert.equal(summary.byFactor.injuries.correct, 1);
  assert.equal(summary.byFactor.injuries.accuracy, 50);
  assert.equal(summary.byFactor.weather.picks, 1);
  assert.equal(summary.byFactor.weather.accuracy, 100);
});

test('summarizePredictions compares followed, passed, and faded leans', () => {
  const summary = summarizePredictions([
    pred({ action: 'followed', winner: { side: 'home' }, winnerResult: 'home' }),
    pred({ action: 'followed', winner: { side: 'home' }, winnerResult: 'away' }),
    pred({ action: 'faded', winner: { side: 'home' }, winnerResult: 'away' })
  ]);
  assert.equal(summary.byAction.followed.picks, 2);
  assert.equal(summary.byAction.followed.accuracy, 50);
  assert.equal(summary.byAction.faded.picks, 1);
  assert.equal(summary.byAction.faded.accuracy, 100);
});

test('accuracy is flagged meaningful only at 20+ picks', () => {
  const few = Array.from({ length: 5 }, () => pred({ winner: { side: 'home' }, winnerResult: 'home' }));
  const many = Array.from({ length: 20 }, () => pred({ winner: { side: 'home' }, winnerResult: 'home' }));
  assert.equal(summarizePredictions(few).winner.meaningful, false);
  assert.equal(summarizePredictions(many).winner.meaningful, true);
});

test('a good record against an easy schedule is discounted; tough schedule is boosted', () => {
  // Equal records, but home faced an easy slate and away a tough one -> away.
  const lean = getLean({
    homeTeam: 'A', awayTeam: 'B',
    homeRecord: '3-3', awayRecord: '3-3',
    homeSOS: 'easy', awaySOS: 'tough'
  });
  assert.equal(lean.winner.side, 'away');
  assert.ok(lean.winner.reasons.some((r) => /schedule|strength|sos/i.test(r)));
  assert.ok(lean.factors.includes('sos'));
});

test('an easy home schedule against a stronger-road team flips the lean toward the road team', () => {
  const lean = getLean({
    homeTeam: 'A', awayTeam: 'B',
    homeRecord: '4-2', awayRecord: '4-2',
    homeSOS: 'easy', awaySOS: 'tough'
  });
  assert.equal(lean.winner.side, 'away');
});

test('a star out leans against that team and outweighs the home bump', () => {
  const lean = getLean({
    homeTeam: 'A', awayTeam: 'B',
    homeRecord: '3-3', awayRecord: '3-3',
    homeStarOut: 1
  });
  assert.equal(lean.winner.side, 'away');
  assert.ok(lean.factors.includes('star'));
  assert.ok(lean.factors.includes('injuries'));
  assert.ok(lean.winner.reasons.some((r) => /star/i.test(r)));
});

test('no star or sos inputs keep the bare factor list unchanged', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B' });
  assert.deepEqual(lean.factors, ['home']);
});

test('a total line moving up leans over and reports a line factor', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', total: 50, totalOpen: 45 });
  assert.equal(lean.total.side, 'over');
  assert.ok(lean.factors.includes('line'));
  assert.ok(lean.total.reasons.some((r) => /moved|line movement/i.test(r)));
});

test('a spread line moving toward the home team nudges home and reports a line factor', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', spread: -5.5, spreadOpen: -3.5 });
  assert.ok(lean.factors.includes('line'));
  assert.ok(lean.winner.reasons.some((r) => /moved|line movement/i.test(r)));
});

test('a tiny line move below half a point does not trigger the line factor', () => {
  const lean = getLean({ homeTeam: 'A', awayTeam: 'B', total: 48.5, totalOpen: 48 });
  assert.ok(!lean.factors.includes('line'));
});

test('stakeUnits maps confidence to fractional-Kelly units and skips fades', () => {
  assert.equal(stakeUnits('low', 'followed'), 0.5);
  assert.equal(stakeUnits('medium', 'followed'), 1);
  assert.equal(stakeUnits('high', 'followed'), 1.5);
  assert.equal(stakeUnits('high', 'passed'), 1.5);
  assert.equal(stakeUnits('high', 'faded'), 0);
  assert.equal(stakeUnits('unknown', 'followed'), 0.5);
});
