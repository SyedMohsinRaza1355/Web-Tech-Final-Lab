export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
export const TYPES = ['Income', 'Expense'];
export const MAX_AMOUNT = 9_999_999_999.99; // numeric(12,2)

const rules = {
  title(v) {
    const t = typeof v === 'string' ? v.trim() : '';
    // count code points, the same way Postgres char_length does
    if (!t || [...t].length > 100) return { error: 'title is required (1-100 characters)' };
    // Postgres text cannot store NUL
    if (t.includes('\0')) return { error: 'title contains an invalid character' };
    return { value: t };
  },
  amount(v) {
    const n = typeof v === 'number' || (typeof v === 'string' && v.trim()) ? Number(v) : NaN;
    if (!Number.isFinite(n) || n <= 0 || n > MAX_AMOUNT) return { error: 'amount must be a number greater than 0' };
    // exact test: a float tolerance wrongly rejects large valid amounts
    if (Math.round(n * 100) / 100 !== n) return { error: 'amount can have at most 2 decimal places' };
    return { value: n };
  },
  category(v) {
    return CATEGORIES.includes(v) ? { value: v } : { error: `category must be one of: ${CATEGORIES.join(', ')}` };
  },
  date(v) {
    const ok =
      typeof v === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      v >= '1970-01-01' &&
      v <= '2100-12-31' &&
      // round trip rejects impossible dates such as 2026-02-30
      new Date(`${v}T00:00:00Z`).toJSON()?.startsWith(v);
    return ok ? { value: v } : { error: 'date must be a real date in YYYY-MM-DD format' };
  },
  type(v) {
    return TYPES.includes(v) ? { value: v } : { error: `type must be one of: ${TYPES.join(', ')}` };
  },
};

/**
 * Validates a request body. Only known fields are copied, so clients cannot set id or created_at.
 * partial = true (PATCH) checks just the fields that were sent.
 */
export function validateExpense(body, { partial = false } = {}) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { errors: { body: 'request body must be a JSON object' } };
  }
  const data = {};
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    if (partial && !Object.hasOwn(body, field)) continue;
    const { value, error } = rule(body[field]);
    if (error) errors[field] = error;
    else data[field] = value;
  }
  if (Object.keys(errors).length) return { errors };
  if (!Object.keys(data).length) return { errors: { body: 'send at least one field to update' } };
  return { data };
}
