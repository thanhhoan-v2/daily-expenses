-- spend_limits stays for the version of the app that is live while this runs.
alter table public.settings
  add column if not exists spend_ranges jsonb check (spend_ranges is null or jsonb_typeof(spend_ranges) = 'array');

update public.settings
set spend_ranges = jsonb_build_array(
  jsonb_build_object('from', 0, 'color', '#16a34a'),
  jsonb_build_object('from', spend_limits[1], 'color', '#2563eb'),
  jsonb_build_object('from', spend_limits[2], 'color', '#ea580c'),
  jsonb_build_object('from', spend_limits[3], 'color', '#dc2626')
)
where spend_limits is not null and spend_ranges is null;
