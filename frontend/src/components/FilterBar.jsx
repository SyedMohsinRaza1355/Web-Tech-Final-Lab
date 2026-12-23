import { CATEGORIES } from '../validate.js';

export default function FilterBar({ category, query, onCategory, onQuery }) {
  return (
    <div className="filters">
      <div className="chips" role="group" aria-label="Filter by category">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} className="chip" aria-pressed={category === c} onClick={() => onCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search by title" aria-label="Search by title" />
    </div>
  );
}
