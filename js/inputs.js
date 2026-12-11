// ── Input validation ──────────────────────────────────────────────────
// Pure: no DOM. Returns a user-facing message, or null when inputs are usable.

export function validateInputs(inputs) {
  if (inputs.retirementAge <= inputs.currentAge) {
    return 'Retirement age must be after current age.';
  }
  return null;
}
