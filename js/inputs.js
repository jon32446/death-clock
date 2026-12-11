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
