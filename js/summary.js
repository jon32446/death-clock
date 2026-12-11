// ── View model ────────────────────────────────────────────────────────
// Turns projection results into the text shown on the page. Pure: no DOM,
// so everything the user sees (apart from the chart drawing) is testable.

import { fmtCurrency, fmtShort } from './format.js';

function fmtStatDeath(trueNever, years) {
  if (trueNever) return '110+';
  return years !== null ? `${years} yrs` : '110+';
}

function scenarioSummary(result, monthlyWithdraw, adjLabel) {
  const { trueNever, deathAge, deathYears, peak, peakAge } = result;
  return {
    statYears: fmtStatDeath(trueNever, deathYears),
    withdraw:  fmtCurrency(monthlyWithdraw) + '/mo',
    peak:      peak !== null ? fmtShort(peak) + adjLabel : '–',
    peakAge:   peakAge !== null ? `age ${peakAge}` : '–',
    death:      trueNever ? '110+' : (deathAge ? `age ${deathAge}` : '–'),
    deathClass: trueNever ? 'sr-val fine' : 'sr-val dead',
    retYears:   trueNever ? '110+ yrs' : (deathYears !== null ? `${deathYears} yrs` : '–'),
  };
}

export function buildSummary(inputs, A, B) {
  const adjLabel = inputs.inflationAdj ? " (today's R)" : '';
  const potVal = A.potAtRetirement;
  return {
    yearsLeft: `${inputs.retirementAge - inputs.currentAge} yrs`,
    pot:       potVal !== null ? fmtShort(potVal) : '–',
    potSub:    inputs.inflationAdj ? "today's money" : 'nominal',
    A: scenarioSummary(A, inputs.withdrawA, adjLabel),
    B: scenarioSummary(B, inputs.withdrawB, adjLabel),
  };
}

// Merge both scenarios onto a shared, sorted age axis; missing points become null.
export function buildChartSeries(A, B) {
  const ages = Array.from(new Set([...A.ages, ...B.ages])).sort((a, b) => a - b);

  function mapSeries(result) {
    const map = {};
    result.ages.forEach((a, i) => { map[a] = result.values[i]; });
    return ages.map(a => map[a] !== undefined ? map[a] : null);
  }

  return { ages, dataA: mapSeries(A), dataB: mapSeries(B) };
}
