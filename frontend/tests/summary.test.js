import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../src/summary.js';

test('totals are exact and balance can be negative', () => {
  const items = [
    { type: 'Income', amount: 0.1 },
    { type: 'Income', amount: 0.2 },
    { type: 'Expense', amount: 1 },
  ];
  assert.deepEqual(summarize(items), { income: 0.3, expense: 1, balance: -0.7 });
  assert.deepEqual(summarize([]), { income: 0, expense: 0, balance: 0 });
});
