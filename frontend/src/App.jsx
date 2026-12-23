import { useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import { byNewest } from './format.js';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    const created = await api.create(values);
    setItems((list) => [...list, created].sort(byNewest));
  }

  return (
    <div className="page">
      <Header />
      <main className="workspace">
        <ExpenseForm onSave={save} />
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
            <ExpenseList items={items} emptyText="No entries yet. Add your first income or expense." />
          )}
        </section>
      </main>
    </div>
  );
}
