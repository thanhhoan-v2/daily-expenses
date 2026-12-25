# Deploy

Deploys are the user's call: prepare, check, give the exact commands. The guard hook asks before `vercel --prod`, `supabase db push` when a new migration can lose data, Vercel production env changes and force pushes. **Every push to `main` deploys to production** through the Vercel Git integration, about 30 seconds later (verified 2026-12-25: `daily-expenses-git-main` alias, "Vercel" commit status). `gh api .../deployments` is empty for this repo, so do not use it to check; use `pnpm vercel ls daily-expenses`.

A commit that reads or writes a new column goes to `main` only after its migration is live. On 2026-12-25 the category budget code was pushed first and the live app returned 500 for about 8 minutes. Order: commit, `supabase db push --dry-run`, `supabase db push` (no need to ask for a migration that only adds, see AGENTS.md), then `git push`. A migration that can lose data needs the user's yes; until then leave the commits unpushed and say so. Unpushed commits on `main` are not safe there: on 2026-12-25 three waiting commits reached `origin/main` from outside the agent session, about 2 minutes before their column existed. Commit such work on a branch and merge it into `main` once the migration is live.

## Vercel

- Project `hephaestus/daily-expenses`; production URL https://daily-expenses-beta.vercel.app. Per-deployment URLs (`daily-expenses-<hash>-hephaestus.vercel.app`) are behind Vercel Authentication; test the alias instead.
- Use `pnpm vercel <args>`: it runs the CLI with this repo's own login in `.vercel-cli/` (gitignored), separate from the global work login (hoan-teammint). First time: `pnpm vercel login`.
- Functions run in `sin1` (`vercel.json`), the same place as the Supabase project (ap-southeast-1). Before that they ran in the default `iad1` and `/api/categories` took 0.7-2.3 s from Vietnam; in `sin1` it takes 0.3-0.6 s once warm, and full pages went from about 1.6 s to 0.4 s (measured 2026-12-25). Check with the `x-vercel-id` header: `<edge>::<function region>::...`.
- Env vars: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (`APP_TIMEZONE` optional, default Asia/Ho_Chi_Minh). The team stores production vars as Sensitive: the dashboard and `env pull` show them blank; that is not a bug. Check them by behaviour (logs, a real request).
- Gotcha (verified 2026-12-12): when an agent runs the Vercel CLI it is non-interactive, so `vercel env add NAME` with a prompt or piped stdin saves an empty value. Always pass `--value`, reading secrets from a command so they are not printed:

```bash
pnpm vercel env add NAME production --sensitive --force --yes --value "$(<command that prints the secret>)"
```

- Env changes apply only to a new deployment: `pnpm vercel --prod`, or the next push to `main`.

## Checks after a deploy

1. `curl -s -o /dev/null -w "%{http_code}" https://daily-expenses-beta.vercel.app/` → 200.
2. `pnpm vercel logs https://daily-expenses-beta.vercel.app --no-follow`: no "Missing SUPABASE" errors.
3. API: `GET /api/categories` → 200 with `ok: true`.

## Rollback

`pnpm vercel ls daily-expenses` → pick the last good deployment → `pnpm vercel promote <url>`. A bad migration needs a new forward migration; there is no down migration.

## Secrets (macOS Keychain)

- `daily-expenses-db-password` (account `supabase`): Postgres password, for `db push`.
- Supabase secret key: not stored; read it from `supabase projects api-keys --reveal` when needed.
