import { formatDay, formatMoney } from '../format.js';
import { summarize } from '../summary.js';
import ExpenseItem from './ExpenseItem.jsx';

export default function ExpenseList({ items, emptyText, onEdit, onDelete }) {
  if (!items.length) return <p className="notice">{emptyText}</p>;

  // items arrive newest first, so grouping keeps that order
  const days = Map.groupBy ? Map.groupBy(items, (item) => item.date) : groupByDate(items);
  return [...days].map(([date, rows]) => (
    <section key={date} className="day">
      <h3>
        {formatDay(date)}
        <span>{dayTotal(rows)}</span>
      </h3>
      <ul>
        {rows.map((item) => (
          <ExpenseItem key={item.id} item={item} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </section>
  ));
}

function dayTotal(rows) {
  const { income, expense } = summarize(rows);
  return [expense && `${formatMoney(expense)} out`, income && `${formatMoney(income)} in`].filter(Boolean).join(', ');
}

// Map.groupBy is missing in browsers older than 2024
function groupByDate(items) {
  const map = new Map();
  for (const item of items) map.set(item.date, [...(map.get(item.date) ?? []), item]);
  return map;
}
