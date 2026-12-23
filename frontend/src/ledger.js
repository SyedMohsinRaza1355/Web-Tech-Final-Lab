// Period, filter and export rules, kept free of React so they can be tested
export const NO_FILTERS = { category: 'All', query: '', type: 'All', from: '', to: '', min: '', max: '' };

export function matches(item, period, f) {
  return (
    (period === 'all' || item.date.startsWith(period)) &&
    (f.category === 'All' || item.category === f.category) &&
    (f.type === 'All' || item.type === f.type) &&
    item.title.toLowerCase().includes(f.query.trim().toLowerCase()) &&
    (!f.from || item.date >= f.from) &&
    (!f.to || item.date <= f.to) &&
    (f.min === '' || item.amount >= Number(f.min)) &&
    (f.max === '' || item.amount <= Number(f.max))
  );
}

export function shiftMonth(month, by) {
  const [year, m] = month.split('-').map(Number);
  return new Date(Date.UTC(year, m - 1 + by, 1)).toISOString().slice(0, 7);
}

const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatMonth = (month) => monthName.format(new Date(`${month}-01T00:00:00Z`));

// A cell starting with = + - @ would run as a formula in a spreadsheet, so it gets a leading quote
const cell = (value) => {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export const COLUMNS = ['id', 'date', 'type', 'category', 'title', 'amount', 'created_at'];
export const toCsv = (items) =>
  [COLUMNS.join(','), ...items.map((item) => COLUMNS.map((c) => cell(item[c] ?? '')).join(','))].join('\r\n');
