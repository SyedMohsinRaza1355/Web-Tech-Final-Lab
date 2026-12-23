import { formatMoney, today } from '../format.js';
import { formatMonth } from '../ledger.js';
import { summarize } from '../summary.js';
import Guilloche from './Guilloche.jsx';

// Balance carries forward up to the end of the chosen month. Income and expense cover that month only.
export default function SummaryCards({ items, period, ready }) {
  const { balance } = summarize(period === 'all' ? items : items.filter((i) => i.date.slice(0, 7) <= period));
  const past = period !== 'all' && period < today().slice(0, 7);
  const { income, expense } = summarize(period === 'all' ? items : items.filter((i) => i.date.startsWith(period)));
  const show = (n) => (ready ? formatMoney(n) : '—');

  let note = 'All income minus all expenses';
  if (ready && period !== 'all') {
    note = income
      ? `${formatMoney(expense)} of ${formatMoney(income)} spent in ${formatMonth(period)}`
      : `${formatMoney(expense)} spent in ${formatMonth(period)}`;
  }

  return (
    <section className="summary" aria-label="Summary">
      <div className="card card-balance">
        <Guilloche />
        <h2>{past ? `Balance at end of ${formatMonth(period)}` : 'Balance now'}</h2>
        <p className="figure">{show(balance)}</p>
        <p>{note}</p>
      </div>
      <div className="card card-in">
        <h2>Total income</h2>
        <p className="figure">{show(income)}</p>
      </div>
      <div className="card card-out">
        <h2>Total expense</h2>
        <p className="figure">{show(expense)}</p>
      </div>
    </section>
  );
}
