// Prediction engine: turns game factors into a transparent betting lean.
// Pure functions only — no storage, no DOM. Every lean carries its reasons
// so the user can see exactly which factors moved the needle.

function str(value) { return String(value || '').trim(); }

function num(value, fallback) {
  const parsed = value === '' || value === null || value === undefined ? NaN : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseRecord(value) {
  if (value && typeof value === 'object') {
    const w = num(value.w, NaN);
    const l = num(value.l, NaN);
    if (Number.isFinite(w) && Number.isFinite(l) && w >= 0 && l >= 0) return { w, l };
    return null;
  }
  const text = str(value);
  const match = /^(\d+)\s*[-–]\s*(\d+)$/.exec(text);
  if (!match) return null;
  return { w: Number(match[1]), l: Number(match[2]) };
}

function winPct(record) {
  if (!record) return null;
  const total = record.w + record.l;
  return total ? record.w / total : 0.5;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Rough league-average combined totals, used when no total line is entered.
const SPORT_AVG_TOTAL = { NFL: 45, NBA: 220, NHL: 6.5, CFB: 55, CBB: 145, WNBA: 160, MLB: 9, Soccer: 2.7 };

// Score > 0 favors home; < 0 favors away. Returns { score, reasons }.
function scoreWinner(input) {
  let score = 0;
  const reasons = [];

  const homePct = winPct(parseRecord(input.homeHomeRec)) ?? winPct(parseRecord(input.homeRecord));
  const awayPct = winPct(parseRecord(input.awayRoadRec)) ?? winPct(parseRecord(input.awayRecord));
  if (homePct !== null && awayPct !== null) {
    const diff = homePct - awayPct;
    if (Math.abs(diff) >= 0.05) {
      score += diff * 100 * 0.5;
      const better = diff > 0 ? input.homeTeam : input.awayTeam;
      const homeSplit = input.homeHomeRec ? `${input.homeTeam} ${input.homeHomeRec} at home` : null;
      const awaySplit = input.awayRoadRec ? `${input.awayTeam} ${input.awayRoadRec} on the road` : null;
      if (homeSplit && awaySplit) {
        reasons.push(`Record: ${homeSplit}; ${awaySplit} (${Math.round(Math.abs(diff) * 100)}% edge)`);
      } else {
        const ctx = diff > 0 ? (homeSplit ? ' at home' : '') : (awaySplit ? ' on the road' : '');
        reasons.push(`Record: ${better} has the better record${ctx} (${Math.round(Math.abs(diff) * 100)}% win-rate edge)`);
      }
    }
  }

  // Home field: a small, honest bump.
  score += 2;
  reasons.push('Home field: slight edge to the home team');

  const restDiff = num(input.homeRest, 0) - num(input.awayRest, 0);
  if (Math.abs(restDiff) >= 2) {
    score += clamp(restDiff, -3, 3) * 1.5;
    const rested = restDiff > 0 ? input.homeTeam : input.awayTeam;
    reasons.push(`Rest: ${rested} has ${Math.abs(restDiff)} more days of rest`);
  }

  const homeOut = num(input.homeOut, 0);
    const awayOut = num(input.awayOut, 0);
    if (homeOut > 0 || awayOut > 0) {
      score += (awayOut - homeOut) * 3.5;
      if (homeOut > awayOut) reasons.push(`Injuries: ${input.homeTeam} missing ${homeOut} key player(s)`);
      if (awayOut > homeOut) reasons.push(`Injuries: ${input.awayTeam} missing ${awayOut} key player(s)`);
    }

    const homeFormPct = winPct(parseRecord(input.homeForm));
    const awayFormPct = winPct(parseRecord(input.awayForm));
    if (homeFormPct !== null && awayFormPct !== null) {
      const diff = homeFormPct - awayFormPct;
      if (Math.abs(diff) >= 0.1) {
        score += diff * 100 * 0.2;
        const hotter = diff > 0 ? input.homeTeam : input.awayTeam;
        const form = diff > 0 ? input.homeForm : input.awayForm;
        reasons.push(`Form: ${hotter} is ${form} in their last 5`);
      }
    }

  return { score, reasons };
}

function confidenceFor(score, low, medium) {
  const abs = Math.abs(score);
  if (abs < low) return 'low';
  if (abs < medium) return 'medium';
  return 'high';
}

// Score > 0 leans over; < 0 leans under. Returns { score, reasons }.
function scoreTotal(input) {
  let score = 0;
  const reasons = [];
  const indoor = Boolean(input.indoor);

  if (!indoor) {
    const wind = num(input.wind, 0);
    if (wind >= 15) {
      score -= 2;
      reasons.push(`Weather: ${wind} mph wind suppresses scoring`);
    }
    const temp = num(input.temp, NaN);
    if (Number.isFinite(temp) && temp < 40) {
      score -= 2;
      reasons.push(`Weather: ${temp}°F cold suppresses scoring`);
    }
    const precip = str(input.precip).toLowerCase();
    if (precip === 'rain' || precip === 'snow') {
      score -= 2;
      reasons.push(`Weather: ${precip} makes scoring harder`);
    }
  } else if (num(input.wind, 0) >= 15 || num(input.temp, NaN) < 40 || ['rain', 'snow'].includes(str(input.precip).toLowerCase())) {
    reasons.push('Venue: indoor — weather factors do not apply');
  }

  const altitude = num(input.altitude, 0);
    if (altitude >= 4000) {
      score += 2;
      reasons.push(`Venue: ${altitude} ft altitude helps scoring`);
    }

    const pace = str(input.pace).toLowerCase();
    if (pace === 'fast') {
      score += 2;
      reasons.push('Pace: fast-paced game helps the over');
    } else if (pace === 'slow') {
      score -= 2;
      reasons.push('Pace: slow game helps the under');
    }

    const homePPG = num(input.homePPG, NaN);
    const awayPPG = num(input.awayPPG, NaN);
    if (Number.isFinite(homePPG) && Number.isFinite(awayPPG)) {
      const expected = homePPG + awayPPG;
      const line = num(input.total, NaN);
      let reference;
      let margin;
      if (Number.isFinite(line)) {
        reference = line;
        margin = Math.max(3, line * 0.05);
      } else {
        reference = SPORT_AVG_TOTAL[str(input.sport)] || NaN;
        margin = Number.isFinite(reference) ? reference * 0.1 : NaN;
      }
      if (Number.isFinite(reference)) {
        const diff = expected - reference;
        if (diff >= margin) {
          score += 2;
          reasons.push(`Scoring: combined ${expected} PPG vs ${reference} leans over`);
        } else if (diff <= -margin) {
          score -= 2;
          reasons.push(`Scoring: combined ${expected} PPG vs ${reference} leans under`);
        }
      }
    }

    return { score, reasons };
  }

function getLean(input) {
  const home = str(input.homeTeam) || 'Home';
  const away = str(input.awayTeam) || 'Away';

  const winner = scoreWinner(input);
  const total = scoreTotal(input);

  const winnerSide = winner.score > 0.5 ? 'home' : winner.score < -0.5 ? 'away' : 'even';
  const winnerConfidence = winnerSide === 'even' ? 'low' : confidenceFor(winner.score, 3, 7);
  const winnerReasons = winner.reasons.length ? winner.reasons : ['Not enough factors entered — no lean on the winner.'];

  const spreadSide = winnerSide === 'even' ? 'even' : winnerSide;
  const spreadReasons = [...winnerReasons];
  const spread = num(input.spread, NaN);
  if (Number.isFinite(spread)) {
    spreadReasons.push(`Line: home ${spread > 0 ? '+' : ''}${spread}`);
  } else {
    spreadReasons.push('No spread line entered — direction only.');
  }

  const totalSide = total.score > 0.5 ? 'over' : total.score < -0.5 ? 'under' : 'even';
  const totalConfidence = totalSide === 'even' ? 'low' : confidenceFor(total.score, 2, 4);
  const totalReasons = total.reasons.length ? [...total.reasons] : ['No weather or venue factors entered — no lean on the total.'];
  const totalLine = num(input.total, NaN);
  if (Number.isFinite(totalLine)) totalReasons.push(`Line: ${totalLine}`);

  return {
    homeTeam: home,
    awayTeam: away,
    winner: { side: winnerSide, confidence: winnerConfidence, reasons: winnerReasons },
    spread: { side: spreadSide, confidence: winnerConfidence, reasons: spreadReasons },
    total: { side: totalSide, confidence: totalConfidence, reasons: totalReasons }
  };
}

function summarizePredictions(predictions) {
  const markets = ['winner', 'spread', 'total'];
  const summary = {};
  for (const market of markets) {
    let picks = 0;
    let correct = 0;
    for (const prediction of predictions || []) {
      const result = prediction[`${market}Result`];
      if (!result) continue;
      picks += 1;
      if (result === prediction[market].side) correct += 1;
    }
    summary[market] = {
      picks,
      correct,
      accuracy: picks ? Number((correct / picks * 100).toFixed(1)) : 0
    };
  }
  return summary;
}

const Predict = { parseRecord, getLean, summarizePredictions };
if (typeof module !== 'undefined' && module.exports) module.exports = Predict;
if (typeof globalThis !== 'undefined') globalThis.Predict = Predict;
