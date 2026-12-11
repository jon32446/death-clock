// ── Entry point: read inputs, compute, write to the DOM ───────────────

import { project } from './projection.js';
import { buildSummary, buildChartSeries } from './summary.js';
import { initChart } from './chart.js';

const $ = id => document.getElementById(id);
const canvas = $('deathChart');

function readInputs() {
  const get = id => parseFloat($(id).value) || 0;
  return {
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
  };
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
  if (inputs.retirementAge <= inputs.currentAge) return;

  const A = project(inputs, inputs.withdrawA);
  const B = project(inputs, inputs.withdrawB);

  render(buildSummary(inputs, A, B));

  const { ages, dataA, dataB } = buildChartSeries(A, B);
  initChart(canvas, ages, dataA, dataB, inputs.currentAge, inputs.retirementAge);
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
