import { useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import { byNewest } from './format.js';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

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
    setEditing(null);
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
            <ExpenseList
              items={items}
              emptyText="No entries yet. Add your first income or expense."
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          )}
        </section>
      </main>
      {deleting && <ConfirmDialog item={deleting} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </div>
  );
}
