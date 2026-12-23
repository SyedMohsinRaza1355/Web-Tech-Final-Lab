import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import PeriodBar from './components/PeriodBar.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import FilterBar from './components/FilterBar.jsx';
import Modal from './components/Modal.jsx';
import Toast from './components/Toast.jsx';
import { byNewest, formatMoney, today } from './format.js';
import { summarize } from './summary.js';
import { NO_FILTERS, matches, toCsv } from './ledger.js';

const PAGE = 100;
const WIDE = window.matchMedia('(min-width: 860px)');
const fields = ({ title, amount, category, date, type }) => ({ title, amount, category, date, type });

// Filters survive a refresh without putting search text or amounts in the page address
function storedFilters() {
  try {
    return { ...NO_FILTERS, ...JSON.parse(sessionStorage.getItem('mera-wallet-filters')) };
  } catch {
    return NO_FILTERS;
  }
}

function download(name, type, text) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

function useMedia(query) {
  const [on, setOn] = useState(query.matches);
  useEffect(() => {
    const change = () => setOn(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, [query]);
  return on;
}

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const change = () => setOnline(navigator.onLine);
    window.addEventListener('online', change);
    window.addEventListener('offline', change);
    return () => {
      window.removeEventListener('online', change);
      window.removeEventListener('offline', change);
    };
  }, []);
  return online;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [adding, setAdding] = useState(() => new URLSearchParams(location.search).has('add'));
  const [period, setPeriod] = useState('all');
  const [filters, setFilters] = useState(storedFilters);
  const [limit, setLimit] = useState(PAGE);
  const [toast, setToast] = useState(null);
  const wide = useMedia(WIDE);
  const online = useOnline();
  const month = today().slice(0, 7);
  const clearToast = useCallback(() => setToast(null), []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const list = await api.list();
      setItems(list);
      // open on this month when it has entries, so an empty month never hides the history
      if (list.some((i) => i.date.startsWith(month))) setPeriod(month);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    sessionStorage.setItem('mera-wallet-filters', JSON.stringify(filters));
    setLimit(PAGE);
  }, [filters, period]);

  // N adds an entry from anywhere on the page
  useEffect(() => {
    const key = (e) => {
      if (e.key?.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest('input, select, textarea, dialog')) return;
      e.preventDefault();
      if (WIDE.matches) document.querySelector('.workspace [name="amount"]').focus();
      else setAdding(true);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const put = (saved) => setItems((list) => [...list.filter((i) => i.id !== saved.id), saved].sort(byNewest));
  const drop = (id) => setItems((list) => list.filter((i) => i.id !== id));
  const hidden = (entry) => (matches(entry, period, filters) ? '' : ' It is hidden by the period or filters.');

  async function create(values) {
    const saved = await api.create(values);
    put(saved);
    setAdding(false);
    setToast({
      message: `Saved.${hidden(saved)}`,
      undo: async () => {
        await api.remove(saved.id);
        drop(saved.id);
      },
    });
  }

  async function update(values) {
    const before = editing;
    const saved = await api.update(before.id, values);
    put(saved);
    // only close the dialog if the user has not moved on to another entry meanwhile
    setEditing((current) => (current?.id === saved.id ? null : current));
    setToast({ message: `Changes saved.${hidden(saved)}`, undo: async () => put(await api.update(before.id, fields(before))) });
  }

  async function remove() {
    const gone = deleting;
    try {
      await api.remove(gone.id);
    } catch (e) {
      if (e.status !== 404) throw e; // already gone is fine
    }
    drop(gone.id);
    setDeleting(null);
    // Undo stores it again under the same id
    setToast({ message: 'Entry deleted.', undo: async () => put(await api.create({ id: gone.id, ...fields(gone) })) });
  }

  const visible = items.filter((i) => matches(i, period, filters));
  const filtering = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);
  const shown = summarize(visible);
  const totals = [
    shown.expense > 0 && `${formatMoney(shown.expense)} spent`,
    shown.income > 0 && `${formatMoney(shown.income)} received`,
  ].filter(Boolean).join(', ');

  return (
    <div className="page">
      <Header />
      {!online && <p className="offline" role="status">You are offline. Saving needs a connection.</p>}
      <PeriodBar period={period} current={month} onPeriod={setPeriod} />
      <SummaryCards items={items} period={period} ready={!loading && !error} />
      <main className="workspace">
        {wide && <ExpenseForm history={items} onSave={create} />}
        <section className="ledger" aria-labelledby="ledger-title">
          <h2 id="ledger-title">Entries</h2>
          {loading ? (
            <div className="skeleton" role="status" aria-label="Loading entries">
              <i /><i /><i /><i />
            </div>
          ) : error ? (
            <div className="notice notice-error" role="alert">
              <p>{error}</p>
              <p>Anything you have typed is safe.</p>
              <button className="button" onClick={load}>Try again</button>
            </div>
          ) : (
            <>
              <FilterBar filters={filters} onChange={setFilters} />
              <p className="count" role="status">
                {visible.length} of {items.length} entries.{totals && ` ${totals}.`}
              </p>
              <ExpenseList
                items={visible.slice(0, limit)}
                emptyText={
                  !items.length ? 'No entries yet. Add your first income or expense.'
                  : filtering ? 'Nothing matches this filter.'
                  : 'No entries in this period.'
                }
                onEdit={setEditing}
                onDelete={setDeleting}
              />
              {visible.length > limit && (
                <button className="button show-more" onClick={() => setLimit(limit + PAGE)}>Show more entries</button>
              )}
              {items.length > 0 && (
                <p className="export">
                  Export all entries:
                  <button className="link" onClick={() => download(`mera-wallet-${today()}.csv`, 'text/csv', toCsv(items))}>CSV</button>
                  <button className="link" onClick={() => download(`mera-wallet-${today()}.json`, 'application/json', JSON.stringify(items, null, 2))}>JSON</button>
                </p>
              )}
            </>
          )}
        </section>
      </main>
      {!wide && (
        <div className="add-bar">
          <button className="button button-primary" onClick={() => setAdding(true)}>Add entry</button>
        </div>
      )}
      {!wide && adding && (
        <Modal label="Add an entry" className="dialog-sheet" onClose={() => setAdding(false)}>
          <ExpenseForm history={items} autoFocus onSave={create} onCancel={() => setAdding(false)} />
        </Modal>
      )}
      {editing && (
        <Modal label="Edit entry" className="dialog-sheet" onClose={() => setEditing(null)}>
          <ExpenseForm key={editing.id} editing={editing} history={items} autoFocus onSave={update} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && <ConfirmDialog item={deleting} onConfirm={remove} onClose={() => setDeleting(null)} />}
      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}
