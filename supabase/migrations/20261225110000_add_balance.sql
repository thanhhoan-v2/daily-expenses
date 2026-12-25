-- Money left = money_in - every expense ever logged, so it carries over from month to month. Null: not set up.
alter table public.settings
  add column if not exists money_in bigint;

create or replace view public.expense_total with (security_invoker = true) as
  select coalesce(sum(amount), 0)::bigint as total from public.expenses;

revoke all on public.expense_total from public, anon, authenticated;
grant select on public.expense_total to service_role;
