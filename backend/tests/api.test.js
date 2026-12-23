// Runs the real Express app against an in-memory store: no database needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/server.js';
import { validateExpense } from '../src/validate.js';

const ID = '11111111-1111-4111-8111-111111111111';
const good = { title: ' Lunch ', amount: '450.50', category: 'Food', date: '2026-12-20', type: 'Expense' };

test('validation accepts a good record and strips unknown fields', () => {
  const { data } = validateExpense({ ...good, id: 'hack', created_at: 'x' });
  assert.deepEqual(data, { title: 'Lunch', amount: 450.5, category: 'Food', date: '2026-12-20', type: 'Expense' });
});

test('every paisa value up to the column limit is accepted', () => {
  for (let paisa = 999_999_999_999; paisa > 999_999_990_000; paisa -= 1) {
    assert.ok(validateExpense({ ...good, amount: paisa / 100 }).data, String(paisa / 100));
  }
});

test('validation rejects bad values', () => {
  const bad = {
    title: ['', '   ', 5, 'x'.repeat(101), 'a\0b'],
    amount: [0, -1, '', 'abc', null, true, [], Infinity, 1.234, 1e11],
    category: ['food', 'Rent', undefined],
    date: ['2026-02-30', '20-12-2026', '1969-12-31', '2101-01-01', null],
    type: ['income', ''],
  };
  for (const [field, values] of Object.entries(bad)) {
    for (const value of values) {
      assert.ok(validateExpense({ ...good, [field]: value }).errors?.[field], `${field}=${String(value)}`);
    }
  }
  assert.ok(validateExpense([good]).errors);
  assert.ok(validateExpense({}, { partial: true }).errors);
  assert.deepEqual(validateExpense({ amount: 19.99 }, { partial: true }).data, { amount: 19.99 });
});

test('HTTP status codes', async (t) => {
  const rows = new Map();
  let broken = false;
  const fail = () => { if (broken) throw new Error('secret database detail'); };
  const store = {
    list: async () => (fail(), [...rows.values()]),
    get: async (id) => rows.get(id) ?? null,
    create: async (row) => (rows.set(ID, { id: ID, ...row }), rows.get(ID)),
    update: async (id, row) => (rows.has(id) ? (rows.set(id, { ...rows.get(id), ...row }), rows.get(id)) : null),
    remove: async (id) => (rows.delete(id) ? { id } : null),
  };
  const server = createApp(store, { origins: ['https://ok.example'] }).listen(0);
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const call = async (method, path, body, headers = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    return { status: res.status, headers: res.headers, body: await res.json().catch(() => null) };
  };
  const item = `/api/expenses/${ID}`;

  assert.equal((await call('POST', '/api/expenses', good)).status, 201);
  assert.equal((await call('POST', '/api/expenses', {})).status, 400);
  assert.equal((await call('POST', '/api/expenses', '{oops')).status, 400);
  assert.equal((await call('POST', '/api/expenses', { title: 'x'.repeat(20000) })).status, 413);
  assert.equal((await call('GET', '/api/expenses')).body.length, 1);
  assert.equal((await call('GET', item)).status, 200);
  assert.equal((await call('GET', '/api/expenses/123')).status, 404);
  assert.equal((await call('PUT', item, good)).status, 200);
  assert.equal((await call('PUT', item, { title: 'only title' })).status, 400);
  assert.equal((await call('PATCH', item, { amount: 10 })).body.amount, 10);
  assert.equal((await call('PATCH', item, { amount: -10 })).status, 400);
  assert.equal((await call('DELETE', item)).status, 200);
  for (const method of ['GET', 'DELETE']) assert.equal((await call(method, item)).status, 404);
  assert.equal((await call('PUT', item, good)).status, 404);
  assert.equal((await call('GET', '/nope')).body.message, 'Route not found');

  const allowed = await call('GET', '/api/expenses', undefined, { Origin: 'https://ok.example' });
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://ok.example');
  const denied = await call('GET', '/api/expenses', undefined, { Origin: 'https://evil.example' });
  assert.equal(denied.headers.get('access-control-allow-origin'), null);

  broken = true;
  t.mock.method(console, 'error', () => {});
  const crash = await call('GET', '/api/expenses');
  assert.equal(crash.status, 500);
  assert.doesNotMatch(crash.body.message, /secret/);
});

test('a retried create with the same id stores one entry', async (t) => {
  const rows = new Map();
  const store = {
    create: async (row) => {
      if (rows.has(row.id)) throw Object.assign(new Error('duplicate key'), { code: '23505' });
      rows.set(row.id, row);
      return row;
    },
    update: async (id, row) => (rows.set(id, { id, ...row }), rows.get(id)),
  };
  const server = createApp(store).listen(0);
  t.after(() => server.close());
  const post = (body) =>
    fetch(`http://localhost:${server.address().port}/api/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  assert.equal((await post({ ...good, id: ID })).status, 201);
  assert.equal((await post({ ...good, id: ID })).status, 200);
  assert.equal(rows.size, 1);
  assert.equal((await post({ ...good, id: 'not-a-uuid' })).status, 400);
});
