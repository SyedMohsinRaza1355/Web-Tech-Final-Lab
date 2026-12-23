const money = new Intl.NumberFormat('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatMoney = (n) => `${n < 0 ? '-' : ''}Rs ${money.format(Math.abs(n))}`;
export const formatDay = (iso) => day.format(new Date(`${iso}T00:00:00Z`));
// en-CA prints YYYY-MM-DD in the user's own time zone
export const today = () => new Date().toLocaleDateString('en-CA');

// Same order as the API: newest date first, then newest entry
export const byNewest = (a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at);
