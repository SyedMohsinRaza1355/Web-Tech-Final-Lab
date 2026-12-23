// Same rules as the backend, so the user sees problems before anything is sent.
export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
export const TYPES = ['Income', 'Expense'];

export function validate({ title, amount, category, date }) {
  const errors = {};
  const length = [...title.trim()].length;
  if (!length) errors.title = 'Enter a title, for example "Bus pass".';
  else if (length > 100) errors.title = 'Keep the title to 100 characters or fewer.';

  if (!String(amount).trim()) errors.amount = 'Enter the amount in rupees.';
  else if (!/^\d+(\.\d{1,2})?$/.test(String(amount).trim())) errors.amount = 'Use digits only, with at most 2 decimals.';
  else if (Number(amount) <= 0) errors.amount = 'Amount must be more than 0.';
  else if (Number(amount) > 9_999_999_999.99) errors.amount = 'That amount is too large.';

  if (!CATEGORIES.includes(category)) errors.category = 'Choose a category.';

  if (!date) errors.date = 'Pick a date.';
  else if (date < '1970-01-01' || date > '2100-12-31') errors.date = 'Pick a date between 1970 and 2100.';
  return errors;
}
