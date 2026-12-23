import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/validate.js';

const good = { title: 'Bus pass', amount: '1800', category: 'Travel', date: '2026-12-02' };

test('a complete form has no errors', () => {
  assert.deepEqual(validate(good), {});
});

test('empty and invalid fields are reported', () => {
  assert.deepEqual(Object.keys(validate({ title: ' ', amount: '', category: '', date: '' })), ['title', 'amount', 'category', 'date']);
  for (const amount of ['0', '-5', 'abc', '1.234', '1e3']) assert.ok(validate({ ...good, amount }).amount, amount);
});
