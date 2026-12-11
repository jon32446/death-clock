import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fmtCurrency, fmtShort } from '../js/format.js';

const NBSP = ' '; // en-ZA thousands separator

test('fmtCurrency: en-ZA grouping, rounded to whole rand', () => {
  assert.equal(fmtCurrency(1234567.6), `R1${NBSP}234${NBSP}568`);
  assert.equal(fmtCurrency(0), 'R0');
});

test('fmtCurrency: null/undefined -> dash', () => {
  assert.equal(fmtCurrency(null), '–');
  assert.equal(fmtCurrency(undefined), '–');
});

test('fmtShort: k / M / B suffixes', () => {
  assert.equal(fmtShort(999), 'R999');
  assert.equal(fmtShort(25000), 'R25k');
  assert.equal(fmtShort(10723586), 'R10.7M');
  assert.equal(fmtShort(2.5e9), 'R2.5B');
});

test('fmtShort: negatives and null', () => {
  assert.equal(fmtShort(-25000), '-R25k');
  assert.equal(fmtShort(null), '–');
});
