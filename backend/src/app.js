// Entry point used by Vercel (default export) and by local.js
import 'express'; // lets Vercel detect this file as the Express entry point
import { createApp } from './server.js';
import { createStore } from './store.js';

const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

export default createApp(createStore(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY), { origins });
