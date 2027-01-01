# Data

## Tables (supabase/migrations)

- `categories` (id, name 1-40, icon key, sort, archived, `monthly_budget` or null: one amount for every month, independent of the overall budget; not in the Shortcuts API). Unique on `lower(name)` among non-archived. "Remove" archives, so old expenses keep their label.
- `expenses` (id, amount bigint, thousands of dong, > 0 and <= 1e12, category_id FK restrict, note <= 200, spent_on date, created_at).
- `settings` (one row, id 1): `monthly_budget` or null; `money_in` or null (all the money ever put in; the balance is `money_in` minus every expense dated up to today, so a future one comes off on its date (user's choice, 2026-12-25), it never resets and edits or back-dated expenses correct it; null means not tracked; read it through `getBalance()`); `budget_from_categories` is unused since the user dropped the sum of categories (2026-12-25), drop it in a later migration; `default_category_id` or null (FK, set from a category row in Settings, may point at an archived category, which readers ignore); `spend_ranges` jsonb or null (sorted `[{from, color}]`, 1 to 10, first from 0, null means the defaults). `spend_limits` is its unused predecessor; drop it in a later migration.
- `expense_total` (view, one row): the sum of all expenses. A view because PostgREST returns at most 1000 rows and has aggregates off by default. A new view needs `security_invoker` and an explicit revoke from anon and authenticated: Supabase grants them access by default.
- RLS is on with no policies and anon/authenticated are revoked: only the secret key (server) can read or write. Keep it that way; never add a policy for anon.
- No default categories: `20261212020000_remove_default_categories.sql` deletes the old seed when unused. The user creates categories.

## Migrations

Never edit an applied migration. Add `supabase/migrations/<YYYYMMDDHHMMSS>_<what>.sql`, make it safe to run on a fresh DB and on the live one, then:

```bash
supabase db reset --local     # replays every migration on the local DB
supabase db push              # live project; the guard hook asks only if a new migration can lose data
```

## Local database

`supabase start` needs Docker. Gotcha (verified 2026-12-12): after `supabase link`, `supabase/.temp/rest-version` pins PostgREST to the cloud version (v17.1), which has no Docker image, so `start` fails with "postgrest:v17.1 not found". Move the file aside for the start, then put it back:

```bash
mv supabase/.temp/rest-version supabase/.temp/rest-version.bak
supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
mv supabase/.temp/rest-version.bak supabase/.temp/rest-version
```

Run the app against it by passing env vars on the command line (`.env.local` may point at the cloud project): `SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SECRET_KEY=<local secret from supabase status> pnpm dev`.

## Browser checks without Docker (verified 2026-12-25)

A small Node HTTP server that answers `/rest/v1/{categories,expenses,settings,expense_total}` with JSON is enough to run the app: start it from the scratchpad and pass `SUPABASE_URL=http://127.0.0.1:<port> SUPABASE_SECRET_KEY=stub` to `pnpm exec next start`. Apply the `gte`, `gt` and `lt` filters on `spent_on` (months and planned expenses depend on them) and the `id=eq.` filter, or `/expense/[id]` fails with React error 441 (too many rows for `maybeSingle`). Return one object, not an array, when `Accept` contains `pgrst.object`. To test saving, keep the rows in memory and answer POST (insert, or merge when the id exists), PATCH and DELETE with the `eq` and `in` filters. It does not check constraints or real upserts; use the local database for those. Run `pnpm build` again afterwards.

## Missing SUPABASE_URL or SUPABASE_SECRET_KEY locally

Seen 2026-12-25: `.env.local` held only the `VERCEL_OIDC_TOKEN` written by the Vercel CLI. `vercel env pull` does not help, Sensitive vars come back blank. The guard hook blocks agents from editing `.env*`, so give the user the commands: append `SUPABASE_URL=https://kziyooqzaepzkfeocamg.supabase.co`, and the `sb_secret_...` value from the `api-keys --reveal` command below as `SUPABASE_SECRET_KEY`, piped straight into the file so it is not printed. Warn them that localhost then writes to the live database.

## Cloud project

- Project `daily-expenses`, ref `kziyooqzaepzkfeocamg`, org Main Projects, region ap-southeast-1. Linked in this folder.
- Keys: `supabase projects api-keys --project-ref kziyooqzaepzkfeocamg --reveal -o json`; without `--reveal` the secret key is masked and gives "Invalid API key".
- DB password (only for `db push` and direct SQL): Keychain `security find-generic-password -a supabase -s daily-expenses-db-password -w`, passed as `SUPABASE_DB_PASSWORD`.
- Read live rows only when the user asks; writes only through the app or a migration they approved.
