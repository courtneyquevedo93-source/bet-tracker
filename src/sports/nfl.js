function str(value) { return String(value || '').trim(); }

function num(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function validateGame(raw) {
  if (!str(raw.homeTeam)) return 'Add a home team.';
  if (!str(raw.awayTeam)) return 'Add an away team.';
  if (num(raw.season, 0) < 2000) return 'Season must be a year at or after 2000.';
  if (!(num(raw.week, 0) >= 1 && Number.isInteger(num(raw.week, 0)))) return 'Week must be a whole number.';
  if (!(num(raw.homeRest, 0) >= 0)) return 'Home rest must be zero or more days.';
  if (!(num(raw.awayRest, 0) >= 0)) return 'Away rest must be zero or more days.';
  if (!['H', 'A', 'P'].includes(raw.moneylineWinner)) return 'Moneyline winner must be H (home), A (away), or P (push).';
  return null;
}

function addGame(raw) {
  const error = validateGame(raw);
  if (error) throw new Error(error);
  return {
    id: raw.id,
    season: num(raw.season, new Date().getFullYear()),
    week: num(raw.week, 1),
    date: raw.date || '',
    homeTeam: str(raw.homeTeam),
    awayTeam: str(raw.awayTeam),
    venue: str(raw.venue),
    homeRest: num(raw.homeRest, 0),
    awayRest: num(raw.awayRest, 0),
    homeConsecutive: num(raw.homeConsecutive, 0),
    awayConsecutive: num(raw.awayConsecutive, 0),
    weather: str(raw.weather),
    injuriesHome: str(raw.injuriesHome),
    injuriesAway: str(raw.injuriesAway),
    spreadHome: num(raw.spreadHome, 0),
    total: num(raw.total, 0),
    moneylineWinner: raw.moneylineWinner || 'H',
    spreadResult: raw.spreadResult || 'H',
    totalResult: raw.totalResult || 'O',
    createdAt: raw.createdAt || new Date().toISOString()
  };
}

function record(games) {
  const counts = { totalGames: games.length, homeWins: 0, awayWins: 0, homeCovers: 0, awayCovers: 0, overs: 0, unders: 0 };
  for (const game of games) {
    if (game.moneylineWinner === 'H') counts.homeWins += 1;
    else if (game.moneylineWinner === 'A') counts.awayWins += 1;
    if (game.spreadResult === 'H') counts.homeCovers += 1;
    else if (game.spreadResult === 'A') counts.awayCovers += 1;
    if (game.totalResult === 'O') counts.overs += 1;
    else if (game.totalResult === 'U') counts.unders += 1;
  }
  counts.homeWinRate = counts.totalGames ? num(counts.homeWins / counts.totalGames * 100, 0) : 0;
  return counts;
}

const GameLog = { addGame, validateGame, record };
if (typeof module !== 'undefined' && module.exports) module.exports = { g: GameLog };
if (typeof globalThis !== 'undefined') globalThis.NFLGameLog = GameLog;

