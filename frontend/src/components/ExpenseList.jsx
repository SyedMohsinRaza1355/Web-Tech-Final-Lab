import { formatDay } from '../format.js';
import ExpenseItem from './ExpenseItem.jsx';

export default function ExpenseList({ items, emptyText, onEdit, onDelete }) {
  if (!items.length) return <p className="notice">{emptyText}</p>;

  // items arrive newest first, so grouping keeps that order
  const days = Map.groupBy ? Map.groupBy(items, (item) => item.date) : groupByDate(items);
  return [...days].map(([date, rows]) => (
    <section key={date} className="day">
      <h3>{formatDay(date)}</h3>
      <ul>
        {rows.map((item) => (
          <ExpenseItem key={item.id} item={item} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </section>
  ));
}

// Map.groupBy is missing in browsers older than 2024
function groupByDate(items) {
  const map = new Map();
  for (const item of items) map.set(item.date, [...(map.get(item.date) ?? []), item]);
  return map;
}
