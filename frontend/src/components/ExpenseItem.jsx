import { formatMoney } from '../format.js';

export default function ExpenseItem({ item, onEdit, onDelete }) {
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
      <div className="entry-actions">
        <button className="link" onClick={() => onEdit(item)} aria-label={`Edit ${item.title}`}>Edit</button>
        <button className="link link-danger" onClick={() => onDelete(item)} aria-label={`Delete ${item.title}`}>Delete</button>
      </div>
    </li>
  );
}
