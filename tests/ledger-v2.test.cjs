const test = require('node:test');
const assert = require('node:assert/strict');
const { settleAmerican, impliedProbability, americanToDecimal, summarizeBetsAmerican, validateAmericanBet } = require('../src/ledger-v2.js');

test('minus odds win returns stake times 100 divided by absolute odds', () => {
  assert.equal(settleAmerican({ stake: 10, odds: -110, result: 'win' }).profit, 10 * 100 / 110);
});

test('plus odds win returns stake times odds divided by 100', () => {
  assert.equal(settleAmerican({ stake: 10, odds: +150, result: 'win' }).profit, 10 * 150 / 100);
});

test('loss returns negative stake', () => {
  assert.equal(settleAmerican({ stake: 10, odds: -110, result: 'loss' }).profit, -10);
});

test('push returns zero profit', () => {
  assert.equal(settleAmerican({ stake: 10, odds: -110, result: 'push' }).profit, 0);
});

test('implied probability minus odds formula', () => {
  assert.equal(impliedProbability(-110), 110 / (110 + 100));
});

test('implied probability plus odds formula', () => {
  assert.equal(impliedProbability(+150), 100 / (150 + 100));
});

test('american to decimal conversion', () => {
  assert.equal(americanToDecimal(-110), 1 + 100 / 110);
  assert.equal(americanToDecimal(+150), 1 + 150 / 100);
});

test('summary includes record win loss push pending profit roi units and bankroll', () => {
  const summary = summarizeBetsAmerican([
    { stake: 10, odds: -110, result: 'win', units: 1, bankrollStart: 1000 },
    { stake: 10, odds: -110, result: 'loss', units: 1, bankrollStart: 1000 },
    { stake: 10, odds: -110, result: 'pending', units: 1, bankrollStart: 1000 }
  ]);
  assert.equal(summary.wins, 1);
  assert.equal(summary.losses, 1);
  assert.equal(summary.pending, 1);
  assert.equal(summary.profit, 10 * 100 / 110 - 10);
  assert.equal(summary.unitsWagered, 3);
  assert.equal(summary.bankrollEnd, 1000 + summary.profit);
});

test('american bet validation requires positive stake and integer odds', () => {
  assert.match(validateAmericanBet({ stake: 0, odds: -110 }), /stake/i);
  assert.match(validateAmericanBet({ stake: 10, odds: 0 }), /odds/i);
  assert.equal(validateAmericanBet({ stake: 10, odds: -110 }), null);
});
