alter table public.settings
  add column if not exists spend_limits bigint[] check (
    spend_limits is null
    or (cardinality(spend_limits) = 3 and spend_limits[1] > 0 and spend_limits[1] < spend_limits[2] and spend_limits[2] < spend_limits[3])
  );
