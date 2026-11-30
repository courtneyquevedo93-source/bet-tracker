const SPORTS = ['NFL', 'NBA', 'NHL', 'CFB', 'CBB', 'WNBA', 'MLB', 'Soccer'];
const SPORT_LABELS = { NFL: 'NFL', NBA: 'NBA', NHL: 'NHL', CFB: 'College Football', CBB: 'College Basketball', WNBA: 'WNBA', MLB: 'MLB', Soccer: 'Soccer' };

function str(value) { return String(value || '').trim(); }

function num(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeSport(value) {
  const input = str(value).toLowerCase();
  return SPORTS.find((sport) => sport.toLowerCase() === input) || null;
}

function validateGame(raw) {
  if (!str(raw.homeTeam)) return 'Add a home team.';
  if (!str(raw.awayTeam)) return 'Add an away team.';
  if (!normalizeSport(raw.sport)) return `Sport must be one of: ${SPORTS.join(', ')}.`;
  if (num(raw.season, 0) < 2000) return 'Season must be a year at or after 2000.';
  if (num(raw.week, 0) >= 1 && !Number.isInteger(num(raw.week, 0))) return 'Week must be a whole number.';
  if (!(num(raw.homeRest, 0) >= 0)) return 'Home rest must be zero or more days.';
  if (!(num(raw.awayRest, 0) >= 0)) return 'Away rest must be zero or more days.';
  if (!['H', 'A', 'P'].includes(raw.moneylineWinner)) return 'Moneyline winner must be H (home), A (away), or P (push).';
  return null;
}

function addGame(raw) {
  const error = validateGame(raw);
  if (error) throw new Error(error);
  const sport = normalizeSport(raw.sport);
  return {
    id: raw.id,
    sport,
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
    pitcherHome: str(raw.pitcherHome),
    pitcherAway: str(raw.pitcherAway),
    bullpenHome: str(raw.bullpenHome),
    bullpenAway: str(raw.bullpenAway),
    goalieHome: str(raw.goalieHome),
    goalieAway: str(raw.goalieAway),
    xgHome: num(raw.xgHome, 0),
    xgAway: num(raw.xgAway, 0),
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

function pct(part, whole) { return whole ? Number(((part / whole) * 100).toFixed(0)) : 0; }

function bucket(set, name, restDiff, spreadSign) {
  const count = set.length;
  if (!count) return null;
  const homeWins = set.filter((game) => game.moneylineWinner === 'H').length;
  const homeCovers = set.filter((game) => game.spreadResult === 'H').length;
  const overs = set.filter((game) => game.totalResult === 'O').length;
  return {
    bucket: name,
    dest: restDiff !== undefined ? restDiff : spreadSign,
    count,
    homeWinRate: pct(homeWins, count),
    homeCoverRate: pct(homeCovers, count),
    overRate: pct(overs, count)
  };
}

function analyzePatterns(games) {
  const list = Array.isArray(games) ? games : [];
  const byRest = [];
  const byFavorite = [];
  for (const restKey of ['Home more rest', 'Even rest', 'Away more rest']) {
    const set = list.filter((game) => {
      const diff = Number(game.homeRest) - Number(game.awayRest);
      if (restKey === 'Home more rest') return diff >= 2;
      if (restKey === 'Away more rest') return diff <= -2;
      return Math.abs(diff) < 2;
    });
    const result = bucket(set, restKey, restKey);
    if (result) byRest.push(result);
  }
  for (const favKey of ['Home favored', 'Pick / even', 'Home dog']) {
    const set = list.filter((game) => {
      const spread = Number(game.spreadHome);
      if (favKey === 'Home favored') return spread < 0;
      if (favKey === 'Home dog') return spread > 0;
      return spread === 0;
    });
    const result = bucket(set, favKey, favKey);
    if (result) byFavorite.push(result);
  }
  return { totalGames: list.length, byRest, byFavorite };
}

const GameLog = { SPORTS, SPORT_LABELS, normalizeSport, addGame, validateGame, record, analyzePatterns };
if (typeof module !== 'undefined' && module.exports) module.exports = { g: GameLog };
if (typeof globalThis !== 'undefined') globalThis.SportsGameLog = GameLog;

