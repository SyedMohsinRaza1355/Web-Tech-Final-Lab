-- Mera Wallet: one row per income or expense entry.
create table if not exists public.expenses (
  id         uuid          primary key default gen_random_uuid(),
  title      text          not null check (char_length(btrim(title)) between 1 and 100),
  amount     numeric(12,2) not null check (amount > 0),
  category   text          not null check (category in ('Food','Travel','Bills','Other')),
  date       date          not null,
  type       text          not null check (type in ('Income','Expense')),
  created_at timestamptz   not null default now()
);

create index if not exists expenses_date_idx on public.expenses (date desc, created_at desc, id);

-- Only the backend (secret key) may touch the table: RLS on, no policies, no anon grants.
alter table public.expenses enable row level security;
revoke all on public.expenses from anon, authenticated;
grant select, insert, update, delete on public.expenses to service_role;
