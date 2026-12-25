alter table public.categories
  add column if not exists monthly_budget bigint check (monthly_budget is null or monthly_budget > 0);
