import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateInputs, roundAges } from '../js/inputs.js';

test('validateInputs: retirement after current age is valid', () => {
  assert.equal(validateInputs({ currentAge: 35, retirementAge: 65 }), null);
});

test('validateInputs: retirement at or before current age is an error', () => {
  assert.match(validateInputs({ currentAge: 65, retirementAge: 65 }), /after current age/);
  assert.match(validateInputs({ currentAge: 70, retirementAge: 65 }), /after current age/);
});

test('roundAges: ages become whole years, other fields untouched', () => {
  const out = roundAges({ currentAge: 35.5, retirementAge: 64.4, growthPre: 6.5, currentAssets: 1000.7 });
  assert.deepEqual(out, { currentAge: 36, retirementAge: 64, growthPre: 6.5, currentAssets: 1000.7 });
});
