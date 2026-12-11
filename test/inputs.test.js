import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateInputs } from '../js/inputs.js';

test('validateInputs: retirement after current age is valid', () => {
  assert.equal(validateInputs({ currentAge: 35, retirementAge: 65 }), null);
});

test('validateInputs: retirement at or before current age is an error', () => {
  assert.match(validateInputs({ currentAge: 65, retirementAge: 65 }), /after current age/);
  assert.match(validateInputs({ currentAge: 70, retirementAge: 65 }), /after current age/);
});
