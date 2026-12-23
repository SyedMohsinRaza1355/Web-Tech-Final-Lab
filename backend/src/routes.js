import { Router } from 'express';
import { validateExpense } from './validate.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function expenseRoutes(store) {
  const router = Router();
  const notFound = (res) => res.status(404).json({ message: 'Expense not found' });
  const invalid = (res, errors) => res.status(400).json({ message: Object.values(errors).join('; '), errors });

  // try/catch in one place: any database or server error becomes a JSON 500
  const handle = (fn) => async (req, res, next) => {
    try {
      await fn(req, res);
    } catch (error) {
      next(error);
    }
  };

  // A malformed id cannot exist, so it is a 404 rather than a database error
  router.param('id', (req, res, next, id) => (UUID.test(id) ? next() : notFound(res)));

  router.get('/', handle(async (req, res) => {
    res.json(await store.list());
  }));

  router.get('/:id', handle(async (req, res) => {
    const row = await store.get(req.params.id);
    return row ? res.json(row) : notFound(res);
  }));

  router.post('/', handle(async (req, res) => {
    const { data, errors } = validateExpense(req.body);
    if (errors) return invalid(res, errors);
    // Optional client key: the app reuses it on retry, so one entry is never stored twice
    const { id } = req.body;
    if (id !== undefined && !(typeof id === 'string' && UUID.test(id))) return invalid(res, { id: 'id must be a UUID' });
    let row;
    try {
      row = await store.create(id ? { id, ...data } : data);
    } catch (error) {
      if (!id || error.code !== '23505') throw error; // 23505 = the key is already stored
      return res.json(await store.update(id, data));
    }
    return res.status(201).location(`/api/expenses/${row.id}`).json(row);
  }));

  const update = (partial) => handle(async (req, res) => {
    const { data, errors } = validateExpense(req.body, { partial });
    if (errors) return invalid(res, errors);
    const row = await store.update(req.params.id, data);
    return row ? res.json(row) : notFound(res);
  });
  router.put('/:id', update(false));
  router.patch('/:id', update(true));

  router.delete('/:id', handle(async (req, res) => {
    const row = await store.remove(req.params.id);
    return row ? res.json({ message: 'Expense deleted', id: row.id }) : notFound(res);
  }));

  return router;
}
