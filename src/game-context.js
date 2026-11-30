const SUPPORTED_SPORTS = ['football', 'nfl', 'soccer', 'basketball', 'nba', 'hockey', 'nhl', 'baseball', 'mlb'];
const CRITICAL_POSITIONS = ['QB', 'PG', 'SP', 'G'];

function fail(message) { throw new Error(message); }

function GameContextCreate(sport, data = {}) {
  const normalized = String(sport || '').toLowerCase();
  if (!SUPPORTED_SPORTS.includes(normalized)) fail('Unsupported sport: ' + (sport || '(none)'));
  return {
    sport: normalized,
    date: data.date || '',
    homeTeam: data.homeTeam || '',
    awayTeam: data.awayTeam || '',
    venue: data.venue || '',
    homeRestDays: Number(data.homeRestDays) >= 0 ? Number(data.homeRestDays) : 0,
    awayRestDays: Number(data.awayRestDays) >= 0 ? Number(data.awayRestDays) : 0,
    homeConsecutive: Number(data.homeConsecutive) || 0,
    awayConsecutive: Number(data.awayConsecutive) || 0,
    awayConsecutiveRoadGames: Number(data.awayConsecutiveRoadGames) || 0,
    weather: data.weather || null
  };
}

function homeAdvantage(ctx) {
  const homeRest = Number(ctx.homeRestDays) || 0;
  const awayRest = Number(ctx.awayRestDays) || 0;
  return { homeAdvantage: true, homeRestAdvantage: homeRest - awayRest };
}

function travelFatigue(ctx) {
  const awayConsecutiveRoadGames = Number(ctx.awayConsecutiveRoadGames) || 0;
  return {
    awayFatigue: awayConsecutiveRoadGames >= 2,
    awayConsecutiveRoadGames,
    homeAdvantage: true
  };
}

function consecutiveGames(games, team, targetDate) {
  const same = String(team || '').trim().toLowerCase();
  if (!same) return 0;
  return games.filter((game) =>
    String(game.team || '').trim().toLowerCase() === same &&
    String(game.date || '') <= String(targetDate || '')
  ).length;
}

function InjuryReportCreate(team, players) {
  const list = Array.isArray(players) ? players : [];
  const out = list.filter((player) => /^out$/i.test(String(player.status || '').trim()));
  const questionable = list.filter((player) => /^questionable$/i.test(String(player.status || '').trim()));
  return {
    team,
    outCount: out.length,
    questionableCount: questionable.length,
    criticalOut: out.some((player) => CRITICAL_POSITIONS.includes(String(player.position || '').trim().toUpperCase()))
  };
}

function matchupSummary(teamA, teamB, history) {
  const a = String(teamA || '').trim();
  const b = String(teamB || '').trim();
  const total = history.filter((game) => {
    const winner = String(game.winner || '').trim();
    const loser = String(game.loser || '').trim();
    return (winner === a && loser === b) || (winner === b && loser === a);
  });
  let teamAWins = 0;
  let teamBWins = 0;
  let marginSum = 0;
  for (const game of total) {
    const winner = String(game.winner || '').trim();
    if (winner === a) teamAWins += 1;
    else teamBWins += 1;
    marginSum += Math.abs(Number(game.scoreA) - Number(game.scoreB));
  }
  return {
    totalGames: total.length,
    teamAWins,
    teamBWins,
    avgMargin: total.length ? Math.round(marginSum / total.length) : 0
  };
}

function weatherImpact(ctx) {
  const weather = ctx.weather || {};
  const temperature = Number(weather.temperature);
  const windMph = Number(weather.windMph) || 0;
  return {
    sport: ctx.sport,
    windy: windMph >= 15,
    cold: Number.isFinite(temperature) && temperature <= 40,
    precipitation: weather.precipitation || ''
  };
}

const namespace = {
  create: GameContextCreate,
  SUPPORTED_SPORTS,
  homeAdvantage,
  travelFatigue,
  InjuryReport: { create: InjuryReportCreate },
  consecutiveGames,
  matchupSummary,
  weatherImpact
};
const GameContextExport = {
  GameContext: namespace,
  InjuryReport: { create: InjuryReportCreate },
  consecutiveGames,
  homeAdvantage,
  travelFatigue,
  matchupSummary,
  weatherImpact
};
if (typeof module !== 'undefined' && module.exports) module.exports = GameContextExport;
if (typeof globalThis !== 'undefined') globalThis.GameContext = namespace;

