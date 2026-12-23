import { CATEGORIES, TYPES } from '../validate.js';
import { NO_FILTERS } from '../ledger.js';
import { formatDay, formatMoney } from '../format.js';

const LABELS = {
  category: (v) => v,
  query: (v) => `“${v}”`,
  type: (v) => v,
  from: (v) => `From ${formatDay(v)}`,
  to: (v) => `To ${formatDay(v)}`,
  min: (v) => `At least ${formatMoney(Number(v))}`,
  max: (v) => `At most ${formatMoney(Number(v))}`,
};

export default function FilterBar({ filters, onChange }) {
  const set = (name, value) => onChange({ ...filters, [name]: value });
  const active = Object.keys(LABELS).filter((key) => filters[key] !== NO_FILTERS[key]);
  const input = (name, label, props) => (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      <input id={`f-${name}`} value={filters[name]} onChange={(e) => set(name, e.target.value)} {...props} />
    </div>
  );

  return (
    <>
      <div className="filters">
        <div className="chips" role="group" aria-label="Filter by category">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} className="chip" aria-pressed={filters.category === c} onClick={() => set('category', c)}>
              {c}
            </button>
          ))}
        </div>
        <input type="search" value={filters.query} onChange={(e) => set('query', e.target.value)} placeholder="Search by title" aria-label="Search by title" />
      </div>
      <details className="more">
        <summary>Filter by type, date or amount</summary>
        <div className="more-grid">
          <div className="field">
            <label htmlFor="f-type">Type</label>
            <select id="f-type" value={filters.type} onChange={(e) => set('type', e.target.value)}>
              <option value="All">Income and expense</option>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          {input('from', 'From date', { type: 'date' })}
          {input('to', 'To date', { type: 'date' })}
          {input('min', 'Smallest amount', { type: 'number', min: 0 })}
          {input('max', 'Largest amount', { type: 'number', min: 0 })}
        </div>
      </details>
      {active.length > 0 && (
        <div className="chips" role="group" aria-label="Active filters" style={{ marginTop: 10 }}>
          {active.map((key) => (
            <button key={key} className="chip" onClick={() => set(key, NO_FILTERS[key])} aria-label={`Remove filter ${LABELS[key](filters[key])}`}>
              {LABELS[key](filters[key])} ×
            </button>
          ))}
          <button className="link" onClick={() => onChange(NO_FILTERS)}>Clear filters</button>
        </div>
      )}
    </>
  );
}
