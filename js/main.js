// ── Entry point: read inputs, compute, write to the DOM ───────────────

import { project } from './projection.js';
import { buildSummary, buildChartSeries } from './summary.js';
import { renderChart } from './chart.js';
import { validateInputs, roundAges, parseField } from './inputs.js';

const $ = id => document.getElementById(id);
const canvas = $('deathChart');
const resultsEl = document.querySelector('.results');

// Last valid value per field, so clearing a field doesn't turn it into 0.
const lastValid = {};

function readField(id) {
  const el = $(id);
  const fallback = lastValid[id] ?? (parseFloat(el.defaultValue) || 0);
  const { value, outOfRange } = parseField(el.value, el.min, el.max, fallback);
  lastValid[id] = value;
  el.classList.toggle('out-of-range', outOfRange);
  el.title = outOfRange ? `Allowed range: ${el.min || '–'} to ${el.max || '–'}` : '';
  return value;
}

function readInputs() {
  const get = readField;
  return roundAges({
    currentAge:     get('currentAge'),
    retirementAge:  get('retirementAge'),
    currentAssets:  get('currentAssets'),
    monthlyContrib: get('monthlyContrib'),
    growthPre:      get('growthPre'),
    growthPost:     get('growthPost'),
    inflation:      get('inflation'),
    inflationAdj:   $('inflationAdj').checked,
    withdrawA:      get('withdrawA'),
    withdrawB:      get('withdrawB'),
  });
}

function renderScenario(key, s) {
  $(`statDeath${key}`).textContent = s.statYears;
  $(`sum${key}Withdraw`).textContent = s.withdraw;
  $(`sum${key}Peak`).textContent = s.peak;
  $(`sum${key}PeakAge`).textContent = s.peakAge;
  const deathEl = $(`sum${key}Death`);
  deathEl.textContent = s.death;
  deathEl.className = s.deathClass;
  $(`sum${key}RetYears`).textContent = s.retYears;
}

function render(summary) {
  $('statYearsLeft').textContent = summary.yearsLeft;
  $('statPotLabel').textContent = summary.potLabel;
  $('statPotAtRetirement').textContent = summary.pot;
  $('statPotSub').textContent = summary.potSub;
  renderScenario('A', summary.A);
  renderScenario('B', summary.B);
}

function calculate() {
  const inputs = readInputs();

  // On invalid input, keep the last results but dim them and say why.
  const error = validateInputs(inputs);
  $('ageError').textContent = error ?? '';
  $('ageError').hidden = !error;
  $('retirementAge').classList.toggle('invalid', Boolean(error));
  resultsEl.classList.toggle('stale', Boolean(error));
  if (error) return;

  const A = project(inputs, inputs.withdrawA);
  const B = project(inputs, inputs.withdrawB);

  render(buildSummary(inputs, A, B));

  const { ages, dataA, dataB } = buildChartSeries(A, B);
  renderChart(canvas, ages, dataA, dataB, inputs.currentAge, inputs.retirementAge);
}

// ── Toggle badge ──────────────────────────────────────────────────────
$('inflationAdj').addEventListener('change', function () {
  const badge = $('adjBadge');
  if (this.checked) {
    badge.textContent = 'Inflation-adjusted';
    badge.className = 'inflation-badge adj';
  } else {
    badge.textContent = 'Nominal';
    badge.className = 'inflation-badge nom';
  }
  calculate();
});

// ── Wire up all inputs ────────────────────────────────────────────────
document.querySelectorAll('input[type="number"]').forEach(el => {
  el.addEventListener('input', calculate);
});

calculate();
