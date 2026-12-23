import { useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import ExpenseList from './components/ExpenseList.jsx';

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

  return (
    <div className="page">
      <Header />
      <main className="workspace">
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
