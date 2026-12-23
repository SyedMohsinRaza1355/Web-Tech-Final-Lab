import test from 'node:test';
import assert from 'node:assert/strict';
import { NO_FILTERS, matches, shiftMonth, toCsv } from '../src/ledger.js';
import { parseAmount } from '../src/validate.js';

const bus = { id: '1', date: '2026-12-02', type: 'Expense', category: 'Travel', title: 'Bus pass', amount: 1800 };

test('amounts accept separators, a currency sign and sums', () => {
  assert.equal(parseAmount('Rs 1,250'), 1250);
  assert.equal(parseAmount('450+120'), 570);
  assert.equal(parseAmount('0.1+0.2'), 0.3);
  for (const bad of ['', 'abc', '1.234', '-5', '5+', '1e3']) assert.ok(Number.isNaN(parseAmount(bad)), bad);
});

test('period and filters combine', () => {
  assert.ok(matches(bus, '2026-12', { ...NO_FILTERS, type: 'Expense', min: '1800', max: '1800', from: '2026-12-02' }));
  assert.ok(!matches(bus, '2026-11', NO_FILTERS));
  assert.ok(!matches(bus, 'all', { ...NO_FILTERS, query: 'taxi' }));
  assert.ok(!matches(bus, 'all', { ...NO_FILTERS, to: '2026-12-01' }));
});

test('months roll over the year', () => {
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
});

test('CSV escapes quotes and blocks spreadsheet formulas', () => {
  const csv = toCsv([{ ...bus, title: '=HYPERLINK("x")' }]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`), csv);
});
