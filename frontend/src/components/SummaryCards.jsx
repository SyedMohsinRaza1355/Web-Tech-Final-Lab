import { formatMoney } from '../format.js';
import { summarize } from '../summary.js';
import Guilloche from './Guilloche.jsx';

export default function SummaryCards({ items, ready }) {
  const { income, expense, balance } = summarize(items);
  const show = (n) => (ready ? formatMoney(n) : '—');
  const spent = income > 0 ? Math.round((expense / income) * 100) : null;

  return (
    <section className="summary" aria-label="Summary">
      <div className="card card-balance">
        <Guilloche />
        <h2>Balance</h2>
        <p className="figure">{show(balance)}</p>
        <p>{ready && spent !== null ? `${spent}% of your income has been spent` : 'Income minus expenses'}</p>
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
