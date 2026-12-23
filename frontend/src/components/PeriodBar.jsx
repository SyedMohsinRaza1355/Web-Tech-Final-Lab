import { formatMonth, shiftMonth } from '../ledger.js';

export default function PeriodBar({ period, current, onPeriod }) {
  const all = period === 'all';
  const month = all ? current : period;
  return (
    <div className="period" role="group" aria-label="Period">
      <button className="button" onClick={() => onPeriod(shiftMonth(month, all ? 0 : -1))} aria-label="Previous month">‹</button>
      <strong aria-live="polite">{all ? 'All time' : formatMonth(period)}</strong>
      <button className="button" onClick={() => onPeriod(shiftMonth(month, all ? 0 : 1))} aria-label="Next month">›</button>
      <button className="button" onClick={() => onPeriod(all ? current : 'all')}>{all ? 'This month' : 'All time'}</button>
    </div>
  );
}
