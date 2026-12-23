import { formatMoney } from '../format.js';

export default function ExpenseItem({ item }) {
  const income = item.type === 'Income';
  return (
    <li className="entry">
      <span className={`dot dot-${item.category}`} aria-hidden="true" />
      <div className="entry-text">
        <p className="entry-title">{item.title}</p>
        <p className="entry-meta">{item.category}</p>
      </div>
      <p className={`entry-amount ${income ? 'in' : 'out'}`}>
        <span className="sr-only">{item.type}: </span>
        {income ? '+' : '−'} {formatMoney(item.amount)}
      </p>
    </li>
  );
}
