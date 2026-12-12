---
paths:
  - "supabase/**"
  - "features/**/data.ts"
  - "features/**/service.ts"
  - "lib/db.ts"
---

# Data rules

- Never edit an applied migration; add a new one and replay with `supabase db reset --local`.
- Keep RLS on with no anon policies; the server's secret key is the only way in.
- Writes go through `service.ts` and return `Result`; map Postgres codes (23505 duplicate, 23503 missing FK) to user-facing errors there.
- Load skill topic `expenses:data` before schema work.
