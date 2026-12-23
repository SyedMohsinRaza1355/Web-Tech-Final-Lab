import { useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import FilterBar from './components/FilterBar.jsx';
import { byNewest, formatMoney } from './format.js';
import { summarize } from './summary.js';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setItems(await api.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(values) {
    const saved = editing ? await api.update(editing.id, values) : await api.create(values);
    setItems((list) => [...list.filter((i) => i.id !== saved.id), saved].sort(byNewest));
    // only close the form if the user has not moved on to another entry meanwhile
    setEditing((current) => (current?.id === saved.id ? null : current));
  }

  async function remove() {
    const { id } = deleting;
    try {
      await api.remove(id);
    } catch (e) {
      if (e.status !== 404) throw e; // already gone is fine
    }
    setItems((list) => list.filter((i) => i.id !== id));
    if (editing?.id === id) setEditing(null);
    setDeleting(null);
  }

  const needle = query.trim().toLowerCase();
  const filtering = category !== 'All' || needle !== '';
  const visible = items.filter(
    (i) => (category === 'All' || i.category === category) && i.title.toLowerCase().includes(needle),
  );
  const shown = summarize(visible);

  return (
    <div className="page">
      <Header />
      <SummaryCards items={items} ready={!loading && !error} />
      <main className="workspace">
        <ExpenseForm key={editing?.id ?? 'new'} editing={editing} onSave={save} onCancel={() => setEditing(null)} />
        <section className="ledger" aria-labelledby="ledger-title">
          <h2 id="ledger-title">Entries</h2>
          {loading ? (
            <p className="notice" role="status">Loading…</p>
          ) : error ? (
            <div className="notice notice-error" role="alert">
              <p>{error}</p>
              <button className="button" onClick={load}>Try again</button>
            </div>
          ) : (
            <>
              <FilterBar category={category} query={query} onCategory={setCategory} onQuery={setQuery} />
              <p className="count" role="status">
                {visible.length} of {items.length} entries
                {filtering && `, income ${formatMoney(shown.income)}, expense ${formatMoney(shown.expense)}`}
              </p>
              <ExpenseList
                items={visible}
                emptyText={filtering ? 'Nothing matches this filter.' : 'No entries yet. Add your first income or expense.'}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            </>
          )}
        </section>
      </main>
      {deleting && <ConfirmDialog item={deleting} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </div>
  );
}
