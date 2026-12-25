alter table public.settings
  add column if not exists default_category_id uuid references public.categories (id) on delete set null;
