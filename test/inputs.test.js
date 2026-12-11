import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateInputs, roundAges, parseField } from '../js/inputs.js';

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

test('parseField: in-range number passes through', () => {
  assert.deepEqual(parseField('1234.5', '0', '', 0), { value: 1234.5, outOfRange: false });
  assert.deepEqual(parseField('0', '0', '30', 10), { value: 0, outOfRange: false });
});

test('parseField: clamps to min/max and flags it', () => {
  assert.deepEqual(parseField('120', '40', '80', 65), { value: 80, outOfRange: true });
  assert.deepEqual(parseField('10', '18', '80', 35), { value: 18, outOfRange: true });
  assert.deepEqual(parseField('-5', '0', '', 0), { value: 0, outOfRange: true });
});

test('parseField: empty or non-numeric keeps the fallback (last valid value)', () => {
  assert.deepEqual(parseField('', '18', '80', 35), { value: 35, outOfRange: false });
  assert.deepEqual(parseField('  ', '0', '', 500000), { value: 500000, outOfRange: false });
  assert.deepEqual(parseField('abc', '0', '20', 5), { value: 5, outOfRange: false });
});
