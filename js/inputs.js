// ── Input validation ──────────────────────────────────────────────────
// Pure: no DOM. Returns a user-facing message, or null when inputs are usable.

export function validateInputs(inputs) {
  if (inputs.retirementAge <= inputs.currentAge) {
    return 'Retirement age must be after current age.';
  }
  return null;
}

// The projection steps in whole years, so ages must be whole numbers.
export function roundAges(inputs) {
  return {
    ...inputs,
    currentAge:    Math.round(inputs.currentAge),
    retirementAge: Math.round(inputs.retirementAge),
  };
}

// Parse one number field. `min`/`max` are the input's attribute strings ('' = unbounded).
// Out-of-range values are clamped and flagged; empty or non-numeric input keeps `fallback`
// (the last valid value) rather than silently becoming 0.
export function parseField(raw, min, max, fallback) {
  const parsed = String(raw).trim() === '' ? NaN : Number(raw);
  if (!Number.isFinite(parsed)) return { value: fallback, outOfRange: false };
  const lo = min === '' ? -Infinity : Number(min);
  const hi = max === '' ? Infinity : Number(max);
  const value = Math.min(hi, Math.max(lo, parsed));
  return { value, outOfRange: value !== parsed };
}
