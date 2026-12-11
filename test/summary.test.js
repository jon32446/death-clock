import { test } from 'node:test';
import assert from 'node:assert/strict';
import { project } from '../js/projection.js';
import { buildSummary, buildChartSeries } from '../js/summary.js';

const defaults = {
  currentAge: 35, retirementAge: 65,
  currentAssets: 500000, monthlyContrib: 10000,
  growthPre: 10, growthPost: 6, inflation: 5,
  inflationAdj: true,
  withdrawA: 25000, withdrawB: 40000,
};

function summarise(inputs) {
  const A = project(inputs, inputs.withdrawA);
  const B = project(inputs, inputs.withdrawB);
  return { A, B, s: buildSummary(inputs, A, B) };
}

test('page defaults: headline figures', () => {
  const { s } = summarise(defaults);
  assert.equal(s.yearsLeft, '30 yrs');
  assert.equal(s.pot, 'R10.7M');
  assert.equal(s.potSub, "today's money");
});

test('page defaults: A lasts past MAX_AGE, B runs out at 90 (90.8, rounded down)', () => {
  const { s } = summarise(defaults);
  assert.equal(s.A.death, '110+');
  assert.equal(s.A.deathClass, 'sr-val fine');
  assert.equal(s.B.death, 'age 90');
  assert.equal(s.B.deathClass, 'sr-val dead');
  assert.equal(s.B.statYears, '25 yrs');
  assert.equal(s.B.retYears, '25 yrs');
});

test('pot label follows retirement age', () => {
  assert.equal(summarise(defaults).s.potLabel, 'Projected pot at 65');
  assert.equal(summarise({ ...defaults, retirementAge: 60 }).s.potLabel, 'Projected pot at 60');
});

test('perpetual scenario: years funded is years past retirement, not an age', () => {
  const { s } = summarise(defaults); // A never runs out; retirement at 65, MAX_AGE 110
  assert.equal(s.A.statYears, '45+ yrs');
  assert.equal(s.A.retYears, '45+ yrs');
  assert.equal(s.A.death, '110+');
  const { s: s70 } = summarise({ ...defaults, retirementAge: 70 });
  assert.equal(s70.A.statYears, '40+ yrs');
});

test('withdrawal and peak labels', () => {
  const { s } = summarise(defaults);
  assert.equal(s.A.withdraw, 'R25 000/mo');
  assert.match(s.A.peak, / \(today's R\)$/);
  assert.match(s.B.peakAge, /^age \d+$/);
});

test('nominal mode: no "today\'s" suffixes', () => {
  const { s } = summarise({ ...defaults, inflationAdj: false });
  assert.equal(s.potSub, 'nominal');
  assert.doesNotMatch(s.A.peak, /today/);
});

test('buildChartSeries: shared age axis, values aligned by age', () => {
  const { A, B } = summarise(defaults);
  const { ages, dataA, dataB } = buildChartSeries(A, B);
  assert.deepEqual(ages, A.ages);
  assert.equal(dataA.length, ages.length);
  assert.equal(dataB.length, ages.length);
  assert.equal(dataB[ages.indexOf(92)], null); // ran out at 90.8; chart hits 0 at 91
  assert.equal(dataA[0], A.values[0]);
});
