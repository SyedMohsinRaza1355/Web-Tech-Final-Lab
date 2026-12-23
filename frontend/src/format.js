const whole = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 });
const paisa = new Intl.NumberFormat('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatMoney = (n) => `${n < 0 ? '-' : ''}Rs\u00a0${(Number.isInteger(n) ? whole : paisa).format(Math.abs(n))}`;
export const formatDay = (iso) => day.format(new Date(`${iso}T00:00:00Z`));
// en-CA prints YYYY-MM-DD in the user's own time zone
export const today = () => new Date().toLocaleDateString('en-CA');

// Same order as the API: newest date first, then newest entry
export const byNewest = (a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at);
