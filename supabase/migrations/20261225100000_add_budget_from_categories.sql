alter table public.settings
  add column if not exists budget_from_categories boolean not null default false;
