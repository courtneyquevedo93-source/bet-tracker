(() => {
const TEAMS = [
  { city: 'Dallas', nickname: 'Cowboys', stadium: 'AT&T Stadium' },
  { city: 'New York', nickname: 'Giants', stadium: 'MetLife Stadium' },
  { city: 'Philadelphia', nickname: 'Eagles', stadium: 'Lincoln Financial Field' },
  { city: 'Washington', nickname: 'Commanders', stadium: 'Northwest Stadium' },
  { city: 'Chicago', nickname: 'Bears', stadium: 'Soldier Field' },
  { city: 'Detroit', nickname: 'Lions', stadium: 'Ford Field' },
  { city: 'Green Bay', nickname: 'Packers', stadium: 'Lambeau Field' },
  { city: 'Minnesota', nickname: 'Vikings', stadium: 'U.S. Bank Stadium' },
  { city: 'Atlanta', nickname: 'Falcons', stadium: 'Mercedes-Benz Stadium' },
  { city: 'Carolina', nickname: 'Panthers', stadium: 'Bank of America Stadium' },
  { city: 'New Orleans', nickname: 'Saints', stadium: 'Caesars Superdome' },
  { city: 'Tampa Bay', nickname: 'Buccaneers', stadium: 'Raymond James Stadium' },
  { city: 'Arizona', nickname: 'Cardinals', stadium: 'State Farm Stadium' },
  { city: 'Los Angeles', nickname: 'Rams', stadium: 'SoFi Stadium' },
  { city: 'San Francisco', nickname: '49ers', stadium: 'Levi\u2019s Stadium' },
  { city: 'Seattle', nickname: 'Seahawks', stadium: 'Lumen Field' },
  { city: 'Buffalo', nickname: 'Bills', stadium: 'Highmark Stadium' },
  { city: 'Miami', nickname: 'Dolphins', stadium: 'Hard Rock Stadium' },
  { city: 'New England', nickname: 'Patriots', stadium: 'Gillette Stadium' },
  { city: 'New York', nickname: 'Jets', stadium: 'MetLife Stadium' },
  { city: 'Baltimore', nickname: 'Ravens', stadium: 'M&T Bank Stadium' },
  { city: 'Cincinnati', nickname: 'Bengals', stadium: 'Paycor Stadium' },
  { city: 'Cleveland', nickname: 'Browns', stadium: 'Huntington Bank Field' },
  { city: 'Pittsburgh', nickname: 'Steelers', stadium: 'Acrisure Stadium' },
  { city: 'Houston', nickname: 'Texans', stadium: 'NRG Stadium' },
  { city: 'Indianapolis', nickname: 'Colts', stadium: 'Lucas Oil Stadium' },
  { city: 'Jacksonville', nickname: 'Jaguars', stadium: 'EverBank Stadium' },
  { city: 'Tennessee', nickname: 'Titans', stadium: 'Nissan Stadium' },
  { city: 'Denver', nickname: 'Broncos', stadium: 'Empower Field at Mile High' },
  { city: 'Kansas City', nickname: 'Chiefs', stadium: 'GEHA Field at Arrowhead Stadium' },
  { city: 'Las Vegas', nickname: 'Raiders', stadium: 'Allegiant Stadium' },
  { city: 'Los Angeles', nickname: 'Chargers', stadium: 'SoFi Stadium' }
];

const STADIUMS = [...new Set(TEAMS.map((team) => team.stadium))];

const BY_ALIAS = new Map();
for (const team of TEAMS) {
  [[team.nickname, team], [team.city, team], [`${team.city} ${team.nickname}`, team], [`${team.city} ${team.nickname}s`, team]].forEach(([key, value]) => BY_ALIAS.set(key.toLowerCase(), value));
}

function lookup(input) {
  const key = String(input || '').trim().toLowerCase();
  if (!key) return null;
  return BY_ALIAS.get(key) || null;
}

const NFLTeams = { TEAMS, STADIUMS, lookup };
if (typeof module !== 'undefined' && module.exports) module.exports = NFLTeams;
if (typeof globalThis !== 'undefined') globalThis.NFLTeams = NFLTeams;
})();
