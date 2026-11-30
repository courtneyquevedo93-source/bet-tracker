const SETTLED = new Set(['won', 'lost', 'push', 'void']);

function toMoney(value) {
  return Math.round((Number(value) + Math.sign(Number(value)) * Number.EPSILON) * 100) / 100;
}

function settleBet(bet) {
  const stake = Number(bet.stake) || 0;
  const odds = Number(bet.odds) || 0;
  switch (bet.status) {
    case 'won': {
      const returned = toMoney(stake * odds);
      return { profit: toMoney(returned - stake), returned, settled: true };
    }
    case 'lost':
      return { profit: toMoney(-stake), returned: 0, settled: true };
    case 'push':
    case 'void':
      return { profit: 0, returned: toMoney(stake), settled: true };
    default:
      return { profit: 0, returned: null, settled: false };
  }
}

function summarizeBets(bets) {
  const summary = {
    profit: 0,
    openStake: 0,
    settledStake: 0,
    wins: 0,
    losses: 0,
    pending: 0,
    refunded: 0,
    roi: 0
  };
  for (const bet of bets) {
    const stake = Number(bet.stake) || 0;
    const result = settleBet(bet);
    summary.profit += result.profit;
    if (bet.status === 'pending') {
      summary.openStake += stake;
      summary.pending += 1;
    } else if (bet.status === 'won') {
      summary.settledStake += stake;
      summary.wins += 1;
    } else if (bet.status === 'lost') {
      summary.settledStake += stake;
      summary.losses += 1;
    } else if (bet.status === 'push' || bet.status === 'void') {
      summary.refunded += 1;
    }
  }
  summary.profit = toMoney(summary.profit);
  summary.openStake = toMoney(summary.openStake);
  summary.settledStake = toMoney(summary.settledStake);
  summary.roi = summary.settledStake ? toMoney(summary.profit / summary.settledStake * 100) : 0;
  return summary;
}

function validateBet(bet) {
  if (!String(bet.event || '').trim()) return 'Add an event or matchup.';
  const stake = Number(bet.stake);
  if (!Number.isFinite(stake) || stake <= 0) return 'Stake must be greater than zero.';
  const odds = Number(bet.odds);
  if (!Number.isFinite(odds) || odds <= 1) return 'Decimal odds must be greater than 1.00.';
  return null;
}

function summarizeGames(games) {
  const summary = { games: 0, homeWins: 0, awayWins: 0, ties: 0, avgTotal: 0 };
  let points = 0;
  for (const game of games) {
    if (!Number.isFinite(Number(game.homeScore)) || !Number.isFinite(Number(game.awayScore))) continue;
    const homeScore = Number(game.homeScore);
    const awayScore = Number(game.awayScore);
    summary.games += 1;
    points += homeScore + awayScore;
    if (homeScore > awayScore) summary.homeWins += 1;
    else if (awayScore > homeScore) summary.awayWins += 1;
    else summary.ties += 1;
  }
  summary.avgTotal = summary.games ? Number((points / summary.games).toFixed(1)) : 0;
  return summary;
}

function headToHead(games, teamA, teamB) {
  const a = String(teamA || '').trim().toLowerCase();
  const b = String(teamB || '').trim().toLowerCase();
  const history = { games: 0, teamAWins: 0, teamBWins: 0, ties: 0 };
  if (!a || !b || a === b) return history;
  for (const game of games) {
    const home = String(game.homeTeam || '').trim().toLowerCase();
    const away = String(game.awayTeam || '').trim().toLowerCase();
    if (!((home === a && away === b) || (home === b && away === a))) continue;
    const homeScore = Number(game.homeScore);
    const awayScore = Number(game.awayScore);
    if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore)) continue;
    history.games += 1;
    const scoreA = home === a ? homeScore : awayScore;
    const scoreB = home === b ? homeScore : awayScore;
    if (scoreA > scoreB) history.teamAWins += 1;
    else if (scoreB > scoreA) history.teamBWins += 1;
    else history.ties += 1;
  }
  return history;
}

function validateGame(game) {
  if (!String(game.homeTeam || '').trim() || !String(game.awayTeam || '').trim()) return 'Enter both teams.';
  if (String(game.homeTeam).trim().toLowerCase() === String(game.awayTeam).trim().toLowerCase()) return 'Choose two different teams.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(game.date || ''))) return 'Enter a valid game date.';
  const homeScoreText = String(game.homeScore ?? '').trim();
  const awayScoreText = String(game.awayScore ?? '').trim();
  if (!homeScoreText || !awayScoreText) return 'Enter both final scores.';
  const homeScore = Number(homeScoreText);
  const awayScore = Number(awayScoreText);
  if (!Number.isInteger(homeScore) || homeScore < 0 || !Number.isInteger(awayScore) || awayScore < 0) return 'Scores must be whole numbers of zero or more.';
  return null;
}

function summarizePicks(games) {
  let picks = 0;
  let correct = 0;
  for (const game of games) {
    if (!['home', 'away'].includes(game.myLean)) continue;
    const homeScore = Number(game.homeScore);
    const awayScore = Number(game.awayScore);
    if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore) || homeScore === awayScore) continue;
    picks += 1;
    if ((game.myLean === 'home' && homeScore > awayScore) || (game.myLean === 'away' && awayScore > homeScore)) correct += 1;
  }
  return { picks, correct, accuracy: picks ? Number((correct / picks * 100).toFixed(1)) : 0 };
}

function findGame(games, id) {
  if (!id) return null;
  return games.find((game) => game && game.id === id) || null;
}

function gameLabel(game) {
  if (!game) return '';
  const parts = [];
  if (String(game.sport || '').trim()) parts.push(String(game.sport).trim());
  if (String(game.homeTeam || '').trim() && String(game.awayTeam || '').trim()) {
    parts.push(`${game.homeTeam} v ${game.awayTeam}`);
  }
  const suffix = ['week', 'season']
    .map((key) => (key === 'week' && game.week ? `W${game.week}` : game[key]))
    .filter((value) => value !== undefined && value !== null && value !== '');
  if (suffix.length) parts.push(suffix.join(' '));
  return parts.join(' · ');
}

function summarizeLinked(bets, games) {
  let stake = 0;
  let settledStake = 0;
  let profit = 0;
  let count = 0;
  for (const bet of bets || []) {
    if (!bet || !findGame(games, bet.gameId)) continue;
    count += 1;
    stake += Number(bet.stake) || 0;
    const result = settleBet(bet);
    if (result.settled) {
      settledStake += Number(bet.stake) || 0;
      profit += result.profit;
    }
  }
  profit = toMoney(profit);
  stake = toMoney(stake);
  return {
    bets: count,
    stake,
    profit,
    roi: settledStake ? toMoney(profit / settledStake * 100) : 0
  };
}

const BetLedger = { SETTLED, toMoney, settleBet, summarizeBets, validateBet, summarizeGames, headToHead, validateGame, summarizePicks, findGame, gameLabel, summarizeLinked };
if (typeof module !== 'undefined' && module.exports) module.exports = BetLedger;
if (typeof globalThis !== 'undefined') globalThis.BetLedger = BetLedger;
