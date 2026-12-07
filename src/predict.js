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

function sosAdjust(tag) {
  const t = str(tag).toLowerCase();
  return t === 'tough' ? 0.1 : t === 'easy' ? -0.1 : 0;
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
  const factors = [];

  const homePct = winPct(parseRecord(input.homeHomeRec)) ?? winPct(parseRecord(input.homeRecord));
  const awayPct = winPct(parseRecord(input.awayRoadRec)) ?? winPct(parseRecord(input.awayRecord));
  const sosH = sosAdjust(input.homeSOS);
  const sosA = sosAdjust(input.awaySOS);
  if (sosH !== 0 || sosA !== 0) factors.push('sos');
  if (homePct !== null && awayPct !== null) {
    let diff = homePct - awayPct + (sosH - sosA);
    if (Math.abs(diff) >= 0.05) {
      factors.push('record');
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
      if (sosH !== 0 || sosA !== 0) {
        const slate = (t) => t === 'tough' ? 'a tough slate' : t === 'easy' ? 'an easy slate' : 'an average slate';
        reasons.push(`Strength of schedule: ${input.homeTeam} ${slate(input.homeSOS)} vs ${input.awayTeam} ${slate(input.awaySOS)} — favors the ${better} side`);
      }
    }
  }

  // Home field: a small, honest bump.
  factors.push('home');
  score += 2;
  reasons.push('Home field: slight edge to the home team');

  const restDiff = num(input.homeRest, 0) - num(input.awayRest, 0);
  if (Math.abs(restDiff) >= 2) {
    factors.push('rest');
    score += clamp(restDiff, -3, 3) * 1.5;
    const rested = restDiff > 0 ? input.homeTeam : input.awayTeam;
    reasons.push(`Rest: ${rested} has ${Math.abs(restDiff)} more days of rest`);
  }

  const spreadMove = num(input.spread, NaN) - num(input.spreadOpen, NaN);
  if (Number.isFinite(spreadMove) && Math.abs(spreadMove) > 0.5) {
    factors.push('line');
    score += clamp(-spreadMove, -3, 3) * 0.5;
    const toward = spreadMove < 0 ? input.homeTeam : input.awayTeam;
    reasons.push(`Line movement: spread moved ${Math.abs(spreadMove)} toward ${toward} (market ${spreadMove < 0 ? 'backing home' : 'backing away'})`);
  }

  const homeOut = num(input.homeOut, 0);
    const awayOut = num(input.awayOut, 0);
    const homeStar = num(input.homeStarOut, 0);
    const awayStar = num(input.awayStarOut, 0);
    const effHome = homeOut + homeStar * 2.5;
    const effAway = awayOut + awayStar * 2.5;
    if (effHome > 0 || effAway > 0) {
      factors.push('injuries');
      if (homeStar > 0 || awayStar > 0) factors.push('star');
      score += (effAway - effHome) * 3.5;
      if (effHome > effAway) {
        let note = `Injuries: ${input.homeTeam} missing ${homeOut} key player(s)`;
        if (homeStar > 0) note += `; ${input.homeTeam} missing ${homeStar} star player(s) (weighted heavier)`;
        reasons.push(note);
      }
      if (effAway > effHome) {
        let note = `Injuries: ${input.awayTeam} missing ${awayOut} key player(s)`;
        if (awayStar > 0) note += `; ${input.awayTeam} missing ${awayStar} star player(s) (weighted heavier)`;
        reasons.push(note);
      }
    }

    const homeFormPct = winPct(parseRecord(input.homeForm));
    const awayFormPct = winPct(parseRecord(input.awayForm));
    if (homeFormPct !== null && awayFormPct !== null) {
      const diff = homeFormPct - awayFormPct;
      if (Math.abs(diff) >= 0.1) {
        factors.push('form');
        score += diff * 100 * 0.2;
        const hotter = diff > 0 ? input.homeTeam : input.awayTeam;
        const form = diff > 0 ? input.homeForm : input.awayForm;
        reasons.push(`Form: ${hotter} is ${form} in their last 5`);
      }
    }

  return { score, reasons, factors };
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
  const factors = [];
  const indoor = Boolean(input.indoor);

  if (!indoor) {
    const wind = num(input.wind, 0);
    if (wind >= 15) {
      factors.push('weather');
      score -= 2;
      reasons.push(`Weather: ${wind} mph wind suppresses scoring`);
    }
    const temp = num(input.temp, NaN);
    if (Number.isFinite(temp) && temp < 40) {
      factors.push('weather');
      score -= 2;
      reasons.push(`Weather: ${temp}°F cold suppresses scoring`);
    }
    const precip = str(input.precip).toLowerCase();
    if (precip === 'rain' || precip === 'snow') {
      factors.push('weather');
      score -= 2;
      reasons.push(`Weather: ${precip} makes scoring harder`);
    }
  } else if (num(input.wind, 0) >= 15 || num(input.temp, NaN) < 40 || ['rain', 'snow'].includes(str(input.precip).toLowerCase())) {
    reasons.push('Venue: indoor — weather factors do not apply');
  }

  const altitude = num(input.altitude, 0);
    if (altitude >= 4000) {
      factors.push('altitude');
      score += 2;
      reasons.push(`Venue: ${altitude} ft altitude helps scoring`);
    }

    const pace = str(input.pace).toLowerCase();
    if (pace === 'fast') {
      factors.push('pace');
      score += 2;
      reasons.push('Pace: fast-paced game helps the over');
    } else if (pace === 'slow') {
      factors.push('pace');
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
          factors.push('scoring');
          score += 2;
          reasons.push(`Scoring: combined ${expected} PPG vs ${reference} leans over`);
        } else if (diff <= -margin) {
          factors.push('scoring');
          score -= 2;
          reasons.push(`Scoring: combined ${expected} PPG vs ${reference} leans under`);
        }
      }
    }

    const totalMove = num(input.total, NaN) - num(input.totalOpen, NaN);
  if (Number.isFinite(totalMove) && Math.abs(totalMove) > 0.5) {
    factors.push('line');
    score += clamp(totalMove, -3, 3) * 0.5;
    reasons.push(`Line movement: total moved from ${input.totalOpen} to ${input.total} — money on the ${totalMove > 0 ? 'over' : 'under'}`);
  }

  return { score, reasons, factors };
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
    factors: Array.from(new Set([...winner.factors, ...total.factors])),
    winner: { side: winnerSide, confidence: winnerConfidence, reasons: winnerReasons },
    spread: { side: spreadSide, confidence: winnerConfidence, reasons: spreadReasons },
    total: { side: totalSide, confidence: totalConfidence, reasons: totalReasons }
  };
}

function isCorrect(prediction, market, result) {
  if (prediction.action === 'faded') return result !== prediction[market].side && result !== 'push';
  return result === prediction[market].side;
}

function statFor(picks, correct) {
  return {
    picks,
    correct,
    accuracy: picks ? Number((correct / picks * 100).toFixed(1)) : 0,
    meaningful: picks >= 20
  };
}

function summarizePredictions(predictions) {
  const markets = ['winner', 'spread', 'total'];
  const list = predictions || [];
  const summary = {};
  const bySport = {};
  const byConfidence = {};
  const byFactor = {};
  const byAction = {};

  for (const market of markets) {
    let picks = 0;
    let correct = 0;
    const buckets = {};
    for (const prediction of list) {
      const result = prediction[`${market}Result`];
      if (!result) continue;
      picks += 1;
      if (isCorrect(prediction, market, result)) correct += 1;

      const sport = prediction.sport || 'Unknown';
      bySport[sport] = bySport[sport] || {};
      const sportStat = bySport[sport][market] = bySport[sport][market] || { picks: 0, correct: 0 };
      sportStat.picks += 1;
      if (isCorrect(prediction, market, result)) sportStat.correct += 1;

      const confidence = prediction[market].confidence || 'low';
      byConfidence[market] = byConfidence[market] || {};
      const confStat = byConfidence[market][confidence] = byConfidence[market][confidence] || { picks: 0, correct: 0 };
      confStat.picks += 1;
      if (isCorrect(prediction, market, result)) confStat.correct += 1;

      const factors = Array.isArray(prediction.factors) ? prediction.factors : [];
      for (const factor of factors) {
        const factorStat = byFactor[factor] = byFactor[factor] || { picks: 0, correct: 0 };
        factorStat.picks += 1;
        if (isCorrect(prediction, market, result)) factorStat.correct += 1;
      }

      if (prediction.action) {
        const actionStat = byAction[prediction.action] = byAction[prediction.action] || { picks: 0, correct: 0 };
        actionStat.picks += 1;
        if (isCorrect(prediction, market, result)) actionStat.correct += 1;
      }
    }
    summary[market] = statFor(picks, correct);
  }

  for (const sport of Object.keys(bySport)) {
    for (const market of Object.keys(bySport[sport])) {
      bySport[sport][market] = statFor(bySport[sport][market].picks, bySport[sport][market].correct);
    }
  }
  for (const market of Object.keys(byConfidence)) {
    for (const confidence of Object.keys(byConfidence[market])) {
      byConfidence[market][confidence] = statFor(byConfidence[market][confidence].picks, byConfidence[market][confidence].correct);
    }
  }
  for (const factor of Object.keys(byFactor)) {
    byFactor[factor] = statFor(byFactor[factor].picks, byFactor[factor].correct);
  }
  for (const action of Object.keys(byAction)) {
    byAction[action] = statFor(byAction[action].picks, byAction[action].correct);
  }

  summary.bySport = bySport;
  summary.byConfidence = byConfidence;
  summary.byFactor = byFactor;
  summary.byAction = byAction;
  return summary;
}

function stakeUnits(confidence, action) {
  if (str(action).toLowerCase() === 'faded') return 0;
  return { low: 0.5, medium: 1, high: 1.5 }[str(confidence).toLowerCase()] || 0.5;
}

const Predict = { parseRecord, getLean, summarizePredictions, stakeUnits };
if (typeof module !== 'undefined' && module.exports) module.exports = Predict;
if (typeof globalThis !== 'undefined') globalThis.Predict = Predict;