import { test } from 'node:test';
import assert from 'node:assert/strict';
import { project, MAX_AGE } from '../js/projection.js';

const base = {
  currentAge: 65, retirementAge: 65,
  currentAssets: 0, monthlyContrib: 0,
  growthPre: 0, growthPost: 0, inflation: 0,
  inflationAdj: false,
};
const inputs = overrides => ({ ...base, ...overrides });

function assertClose(actual, expected, tol, msg) {
  assert.ok(Math.abs(actual - expected) <= tol, `${msg ?? ''} expected ${expected} ± ${tol}, got ${actual}`);
}

test('zero growth/inflation: R1.2M at R10k/mo runs out at retirement + 10', () => {
  const r = project(inputs({ currentAssets: 1200000 }), 10000);
  assert.equal(r.deathAge, 75);
});

test('run-out age rounds down: R1.09M at R10k/mo lasts 109 months -> age 74', () => {
  const r = project(inputs({ currentAssets: 1090000 }), 10000);
  assertClose(r.monthsFunded, 109, 1e-9);
  assert.equal(r.deathAge, 74);
  assert.equal(r.deathYears, 9);
});

test('run-out age rounds down: partial final month in year 10 -> age 74', () => {
  // R1.195M covers 119 full months plus half of the 120th: runs out at 74.96.
  const r = project(inputs({ currentAssets: 1195000 }), 10000);
  assertClose(r.monthsFunded, 119.5, 1e-9);
  assert.equal(r.deathAge, 74);
});

test('empty pot at retirement runs out at retirement age', () => {
  const r = project(inputs({ currentAssets: 0 }), 10000);
  assert.equal(r.monthsFunded, 0);
  assert.equal(r.deathAge, 65);
  assert.equal(r.deathYears, 0);
});

test('deathYears === deathAge - retirementAge', () => {
  const r = project(inputs({ currentAssets: 1200000 }), 10000);
  assert.notEqual(r.deathAge, null);
  assert.equal(r.deathYears, r.deathAge - 65);
});

test('accumulation only: R1,000/mo at 0% for 10 yrs -> R120,000', () => {
  const r = project(inputs({ currentAge: 55, monthlyContrib: 1000 }), 0);
  assertClose(r.potAtRetirement, 120000, 1);
});

test('compound growth: R100k x (1 + 0.1/12)^120', () => {
  const r = project(inputs({ currentAge: 55, currentAssets: 100000, growthPre: 10 }), 0);
  assertClose(r.potAtRetirement, 100000 * Math.pow(1 + 0.1 / 12, 120), 5);
});

test('inflation adjustment: real value at retirement <= nominal', () => {
  const b = inputs({ currentAge: 40, currentAssets: 500000, monthlyContrib: 5000, growthPre: 8, growthPost: 5, inflation: 5 });
  const nominal = project(b, 20000).potAtRetirement;
  const real = project({ ...b, inflationAdj: true }, 20000).potAtRetirement;
  assert.ok(real <= nominal + 1, `real=${real} nominal=${nominal}`);
});

test('higher withdrawal runs out earlier (or no later)', () => {
  const b = inputs({ currentAge: 40, currentAssets: 1000000, monthlyContrib: 5000, growthPre: 8, growthPost: 5, inflation: 5 });
  const low = project(b, 15000).deathAge ?? Infinity;
  const high = project(b, 40000).deathAge ?? Infinity;
  assert.ok(high <= low, `low=${low} high=${high}`);
});

test('perpetual fund: monthly growth exceeds withdrawal -> never runs out', () => {
  // R200k at 6% = R1,000/mo interest; withdraw R800/mo.
  const r = project(inputs({ currentAssets: 200000, growthPost: 6 }), 800);
  assert.equal(r.trueNever, true);
  assert.equal(r.deathAge, null);
});

test('zero withdrawal: any positive fund is perpetual', () => {
  const r = project(inputs({ currentAge: 40, currentAssets: 500000, inflation: 5 }), 0);
  assert.equal(r.trueNever, true);
  assert.equal(r.deathAge, null);
});

test("withdrawals are in today's money, inflated from current age", () => {
  // 55 -> 65, 0% growth, 5% inflation: first withdrawal is W x 1.05^10 nominal.
  // Year-1 total = W x 1.05^10 x sum(1.05^(m/12), m=0..11) ≈ 12.27 x first withdrawal,
  // so a 12.0x pot runs out just before 66 and a 12.5x pot just after.
  const W = 10000;
  const firstNominal = W * Math.pow(1.05, 10);
  const deathWithPot = multiple =>
    project(inputs({ currentAge: 55, currentAssets: multiple * firstNominal, inflation: 5 }), W).deathAge;
  assert.equal(deathWithPot(12.0), 65);
  assert.equal(deathWithPot(12.5), 66);
});

test('series: one point per year to MAX_AGE, null after money runs out', () => {
  const r = project(inputs({ currentAge: 60, currentAssets: 1200000 }), 10000);
  assert.equal(r.ages[0], 60);
  assert.equal(r.ages.at(-1), MAX_AGE);
  assert.equal(r.ages.length, MAX_AGE - 60 + 1);
  assert.equal(r.values.length, r.ages.length);
  const deathIdx = r.ages.indexOf(r.deathAge);
  assert.equal(r.values[deathIdx], 0);
  assert.ok(r.values.slice(deathIdx + 1).every(v => v === null));
});
