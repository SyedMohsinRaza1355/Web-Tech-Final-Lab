// The only file that talks to the database.
import { createClient } from '@supabase/supabase-js';

const COLUMNS = 'id,title,amount,category,date,type,created_at';
const PAGE = 1000; // Supabase returns at most 1000 rows per request

export function createStore(url, key) {
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const table = () => db.from('expenses');
  const unwrap = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  return {
    async list() {
      const rows = [];
      // shortcut: loads every row, add cursor pagination and a SQL summary view past ~10k rows
      for (let from = 0; ; from += PAGE) {
        const page = unwrap(
          await table()
            .select(COLUMNS)
            .order('date', { ascending: false })
            .order('created_at', { ascending: false })
            .order('id')
            .range(from, from + PAGE - 1),
        );
        rows.push(...page);
        if (page.length < PAGE) return rows;
      }
    },
    get: async (id) => unwrap(await table().select(COLUMNS).eq('id', id).maybeSingle()),
    create: async (row) => unwrap(await table().insert(row).select(COLUMNS).single()),
    update: async (id, row) => unwrap(await table().update(row).eq('id', id).select(COLUMNS).maybeSingle()),
    remove: async (id) => unwrap(await table().delete().eq('id', id).select('id').maybeSingle()),
  };
}
