// Same rules as the backend, so the user sees problems before anything is sent.
export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
export const TYPES = ['Income', 'Expense'];

// Accepts 1250, "1,250", "Rs 1,250" and sums such as 450+120. NaN when it cannot be read.
export function parseAmount(text) {
  const parts = String(text).replace(/rs\.?|[,\s]/gi, '').split('+');
  if (!parts.every((part) => /^\d+(\.\d{1,2})?$/.test(part))) return NaN;
  return parts.reduce((paisa, part) => paisa + Math.round(Number(part) * 100), 0) / 100;
}

export function validate({ title, amount, category, date }) {
  const errors = {};
  const length = [...title.trim()].length;
  if (!length) errors.title = 'Enter a title, for example "Bus pass".';
  else if (length > 100) errors.title = 'Keep the title to 100 characters or fewer.';

  const value = parseAmount(amount);
  if (!String(amount).trim()) errors.amount = 'Enter the amount in rupees.';
  else if (Number.isNaN(value)) errors.amount = 'Use numbers, with at most 2 decimals. Sums like 450+120 work.';
  else if (value <= 0) errors.amount = 'Amount must be more than 0.';
  else if (value > 9_999_999_999.99) errors.amount = 'That amount is too large.';

  if (!CATEGORIES.includes(category)) errors.category = 'Choose a category.';

  if (!date) errors.date = 'Pick a date.';
  else if (date < '1970-01-01' || date > '2100-12-31') errors.date = 'Pick a date between 1970 and 2100.';
  return errors;
}
