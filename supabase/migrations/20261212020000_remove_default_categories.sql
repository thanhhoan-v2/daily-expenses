-- Categories are now created by the user. Drop the seeded defaults that no expense uses.
delete from public.categories c
where c.name in ('Food', 'Coffee', 'Groceries', 'Transport', 'Shopping', 'Bills', 'Health', 'Fun', 'Other')
  and not exists (select 1 from public.expenses e where e.category_id = c.id);
