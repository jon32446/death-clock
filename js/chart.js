// ── Chart rendering ───────────────────────────────────────────────────
// Uses the global `Chart` from the Chart.js UMD <script> in index.html.

import { MAX_AGE } from './projection.js';
import { fmtCurrency, fmtShort } from './format.js';

let chart = null;

// Convert labels+data arrays into {x, y} point objects for a linear x-axis.
// This ensures Chart.js plots by actual age value, not category index.
function toPoints(lbls, vals) {
  return lbls.map((age, i) => ({ x: age, y: vals[i] }));
}

// Create the chart on first call; afterwards update it in place so typing
// in an input animates the lines instead of rebuilding the whole chart.
export function renderChart(canvas, labels, dataA, dataB, currentAge, retirementAge) {
  if (chart) {
    chart.data.datasets[0].data = toPoints(labels, dataA);
    chart.data.datasets[1].data = toPoints(labels, dataB);
    chart.options.scales.x.min = currentAge;
    chart.options.retirementAge = retirementAge;
    chart.update();
    return;
  }

  chart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      datasets: [
        {
          label: 'Scenario A',
          data: toPoints(labels, dataA),
          borderColor: '#4fc3a1',
          backgroundColor: 'transparent',
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.3,
        },
        {
          label: 'Scenario B',
          data: toPoints(labels, dataB),
          borderColor: '#e07b54',
          backgroundColor: 'transparent',
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.3,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: { duration: 400 },
      interaction: { mode: 'index', intersect: false },
      // Store retirementAge here so the plugin always reads the current value
      retirementAge,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e2127',
          borderColor: '#2a2d33',
          borderWidth: 1,
          titleColor: '#7a8394',
          bodyColor: '#c8ccd4',
          titleFont: { family: "'Space Mono', monospace", size: 11 },
          bodyFont:  { family: "'Space Mono', monospace", size: 12 },
          callbacks: {
            title: items => `Age ${items[0].parsed.x}`,
            label: item => {
              const val = item.raw.y;
              if (val === null) return null;
              return `  ${item.dataset.label}: ${fmtCurrency(val)}`;
            }
          }
        },
        annotation: {}
      },
      scales: {
        x: {
          type: 'linear',
          min: currentAge,
          max: MAX_AGE,
          grid: { color: '#1e2127' },
          ticks: {
            color: '#5a5f6e',
            font: { family: "'Space Mono', monospace", size: 10 },
            maxTicksLimit: 20, // (MAX_AGE - 18) / stepSize ≈ 19 ticks at most; a lower limit makes Chart.js drop stepSize
            stepSize: 5,
            precision: 0,
            callback: val => Number.isInteger(val) ? val : ''
          },
          title: {
            display: true,
            text: 'Age',
            color: '#5a5f6e',
            font: { family: "'Space Mono', monospace", size: 10 }
          }
        },
        y: {
          grid: { color: '#1e2127' },
          ticks: {
            color: '#5a5f6e',
            font: { family: "'Space Mono', monospace", size: 10 },
            callback: val => fmtShort(val)
          },
          title: {
            display: true,
            text: 'Asset value',
            color: '#5a5f6e',
            font: { family: "'Space Mono', monospace", size: 10 }
          }
        }
      }
    },
    plugins: [{
      id: 'retirementLine',
      afterDraw(chart) {
        const { ctx, scales: { x, y } } = chart;
        // Read retirementAge from options so it's always current, never stale
        const retAge = chart.options.retirementAge;
        if (!retAge) return;
        const xPos = x.getPixelForValue(retAge);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(xPos, y.top);
        ctx.lineTo(xPos, y.bottom);
        ctx.strokeStyle = '#3a3d44';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#5a5f6e';
        ctx.font = "10px 'Space Mono', monospace";
        ctx.fillText('retirement', xPos + 6, y.top + 14);
        ctx.restore();
      }
    }]
  });
}
