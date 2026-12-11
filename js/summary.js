// ── View model ────────────────────────────────────────────────────────
// Turns projection results into the text shown on the page. Pure: no DOM,
// so everything the user sees (apart from the chart drawing) is testable.

import { fmtCurrency, fmtShort } from './format.js';
import { MAX_AGE } from './projection.js';

function scenarioSummary(result, monthlyWithdraw, adjLabel, retirementAge) {
  const { deathAge, deathYears, peak, peakAge } = result;
  const outlasts = deathAge === null; // money lasts past MAX_AGE
  const yearsFunded = outlasts ? `${MAX_AGE - retirementAge}+ yrs` : `${deathYears} yrs`;
  return {
    statYears: yearsFunded,
    withdraw:  fmtCurrency(monthlyWithdraw) + '/mo',
    peak:      peak !== null ? fmtShort(peak) + adjLabel : '–',
    peakAge:   peakAge !== null ? `age ${peakAge}` : '–',
    death:      outlasts ? `${MAX_AGE}+` : `age ${deathAge}`,
    deathClass: outlasts ? 'sr-val fine' : 'sr-val dead',
    retYears:   yearsFunded,
  };
}

export function buildSummary(inputs, A, B) {
  const adjLabel = inputs.inflationAdj ? " (today's R)" : '';
  const potVal = A.potAtRetirement;
  return {
    yearsLeft: `${inputs.retirementAge - inputs.currentAge} yrs`,
    potLabel:  `Projected pot at ${inputs.retirementAge}`,
    pot:       potVal !== null ? fmtShort(potVal) : '–',
    potSub:    inputs.inflationAdj ? "today's money" : 'nominal',
    A: scenarioSummary(A, inputs.withdrawA, adjLabel, inputs.retirementAge),
    B: scenarioSummary(B, inputs.withdrawB, adjLabel, inputs.retirementAge),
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
