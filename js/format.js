// ── Formatting helpers ────────────────────────────────────────────────

export const CURRENCY = 'R';

const numberFormat = new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 0 });

export function fmtCurrency(val) {
  if (val === null || val === undefined) return '–';
  return CURRENCY + numberFormat.format(val);
}

export function fmtShort(val) {
  if (val === null || val === undefined) return '–';
  if (val < 0) return '-' + fmtShort(-val);
  if (val >= 1e9) return CURRENCY + (val / 1e9).toFixed(1) + 'B';
  if (val >= 1e6) return CURRENCY + (val / 1e6).toFixed(1) + 'M';
  if (val >= 1e3) return CURRENCY + (val / 1e3).toFixed(0) + 'k';
  return CURRENCY + val.toFixed(0);
}
