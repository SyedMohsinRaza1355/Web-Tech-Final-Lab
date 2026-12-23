import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { expenseRoutes } from './routes.js';

export function createApp(store, { origins = [] } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // real client IP behind the Vercel proxy

  app.use((req, res, next) => {
    res.set({
      'Cache-Control': 'no-store', // money data must never be served stale
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    });
    next();
  });
  app.use(cors({ origin: origins, maxAge: 86400 })); // cache preflights for a day

  // shortcut: counters live in each serverless instance, use a shared store if abuse ever matters
  app.use(rateLimit({
    windowMs: 60_000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many requests, please wait a minute' },
  }));
  app.use(express.json({ limit: '10kb' }));

  app.get(['/', '/api/health'], (req, res) => res.json({ message: 'Mera Wallet API is running' }));
  app.use('/api/expenses', expenseRoutes(store));
  app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

  app.use((error, req, res, next) => {
    // body-parser errors carry a 4xx status; everything else is ours
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    // code and message only: database error details can contain the row's amounts and titles
    if (status === 500) console.error(error.code ?? '', error.message);
    const message =
      error.type === 'entity.parse.failed' ? 'Request body is not valid JSON'
      : status === 500 ? 'Something went wrong on the server'
      : error.message;
    res.status(status).json({ message });
  });

  return app;
}
