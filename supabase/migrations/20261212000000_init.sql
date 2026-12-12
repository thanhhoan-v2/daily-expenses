-- Daily expenses: single-user schema.
-- RLS is on with no policies, so only the server (secret / service_role key) can read or write.

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  icon text not null default 'circle',
  sort integer not null default 1000,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- Names are unique among active categories; an archived name can be reused.
create unique index if not exists categories_active_name_key
  on public.categories (lower(name)) where not archived;

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  amount bigint not null check (amount > 0 and amount <= 1000000000000),
  category_id uuid not null references public.categories (id) on delete restrict,
  note text check (note is null or char_length(note) <= 200),
  spent_on date not null,
  created_at timestamptz not null default now()
);

create index if not exists expenses_spent_on_idx on public.expenses (spent_on desc, created_at desc);

create table if not exists public.settings (
  id smallint primary key default 1 check (id = 1),
  monthly_budget bigint check (monthly_budget is null or monthly_budget > 0)
);

alter table public.categories enable row level security;
alter table public.expenses enable row level security;
alter table public.settings enable row level security;

revoke all on public.categories, public.expenses, public.settings from anon, authenticated;

insert into public.settings (id, monthly_budget) values (1, null) on conflict (id) do nothing;

insert into public.categories (name, icon, sort)
select v.name, v.icon, v.sort
from (values
  ('Food', 'utensils', 1),
  ('Coffee', 'coffee', 2),
  ('Groceries', 'shopping-cart', 3),
  ('Transport', 'bus', 4),
  ('Shopping', 'shopping-bag', 5),
  ('Bills', 'receipt', 6),
  ('Health', 'heart-pulse', 7),
  ('Fun', 'film', 8),
  ('Other', 'circle', 9)
) as v (name, icon, sort)
where not exists (select 1 from public.categories);
