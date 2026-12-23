# Khaata - Personal Expense Tracker

Full-stack CRUD app to record income and expenses, with total income, total expense and balance.

| | |
|---|---|
| Live app | https://khaata-ledger.vercel.app |
| Live API | https://khaata-api-five.vercel.app/api/expenses |
| Stack | React (Vite), Node.js + Express, Supabase (PostgreSQL), Vercel |

## Project structure

```
backend/    Express REST API (the only part that talks to the database)
frontend/   React (Vite) user interface
database/   SQL schema and sample data
docs/       Postman collection, screenshots, documentation
```

## Run locally

Needs Node.js 22 or newer and a free Supabase project.

1. In the Supabase SQL editor, run `database/schema.sql`, then `database/seed.sql` (optional sample data).
2. Backend:
   ```
   cd backend
   npm install
   copy .env.example .env     # then fill in SUPABASE_URL and SUPABASE_SECRET_KEY
   npm run dev                # http://localhost:5000
   ```
3. Frontend, in a second terminal:
   ```
   cd frontend
   npm install
   copy .env.example .env
   npm run dev                # http://localhost:5173
   ```
4. Tests: `npm test` inside `backend` or `frontend`.

## API

| Method | URL | Success | Errors |
|---|---|---|---|
| GET | /api/expenses | 200 | 500 |
| GET | /api/expenses/:id | 200 | 404, 500 |
| POST | /api/expenses | 201 | 400, 500 |
| PUT / PATCH | /api/expenses/:id | 200 | 400, 404, 500 |
| DELETE | /api/expenses/:id | 200 | 404, 500 |

Body: `{ "title": "Bus pass", "amount": 1800, "category": "Travel", "date": "2026-12-02", "type": "Expense" }`

`category` is Food, Travel, Bills or Other. `type` is Income or Expense.

## Deployment

Both folders are separate Vercel projects.

- Backend variables: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CORS_ORIGIN` (the frontend URL).
- Frontend variable: `VITE_API_URL` (the backend URL).
