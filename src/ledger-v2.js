function settleAmerican(bet) {
  const stake = Number(bet.stake) || 0;
  const odds = Number(bet.odds) || 0;
  switch (bet.result) {
    case 'win': {
      const profit = odds < 0 ? stake * 100 / Math.abs(odds) : stake * odds / 100;
      return { profit, returned: stake + profit, settled: true };
    }
    case 'loss':
      return { profit: -stake, returned: 0, settled: true };
    case 'push':
      return { profit: 0, returned: stake, settled: true };
    default:
      return { profit: 0, returned: null, settled: false };
  }
}

function impliedProbability(odds) {
  const value = Number(odds);
  return value < 0 ? Math.abs(value) / (Math.abs(value) + 100) : 100 / (value + 100);
}

function americanToDecimal(odds) {
  const value = Number(odds);
  return value < 0 ? 1 + 100 / Math.abs(value) : 1 + value / 100;
}

function summarizeBetsAmerican(bets) {
  const summary = { wins: 0, losses: 0, push: 0, pending: 0, profit: 0, unitsWagered: 0, bankrollEnd: 0 };
  let bankrollStart = null;
  for (const bet of bets) {
    const result = settleAmerican(bet);
    summary.profit += result.profit;
    summary.unitsWagered += Number(bet.units) || 0;
    if (bet.result === 'win') summary.wins += 1;
    else if (bet.result === 'loss') summary.losses += 1;
    else if (bet.result === 'push') summary.push += 1;
    else if (bet.result === 'pending') summary.pending += 1;
    if (bankrollStart === null && Number.isFinite(Number(bet.bankrollStart))) bankrollStart = Number(bet.bankrollStart);
  }
  const start = bankrollStart ?? 0;
  summary.bankrollEnd = start + summary.profit;
  return summary;
}

function validateAmericanBet(bet) {
  const stake = Number(bet.stake);
  if (!Number.isFinite(stake) || stake <= 0) return 'Stake must be greater than zero.';
  const odds = Number(bet.odds);
  if (!Number.isInteger(odds) || odds === 0) return 'Odds must be a nonzero integer (e.g. -110 or +150).';
  return null;
}

const AmericanLedger = { settleAmerican, impliedProbability, americanToDecimal, summarizeBetsAmerican, validateAmericanBet };
if (typeof module !== 'undefined' && module.exports) module.exports = AmericanLedger;
if (typeof globalThis !== 'undefined') globalThis.AmericanLedger = AmericanLedger;
