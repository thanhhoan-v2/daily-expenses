# Daily Expenses

A mobile-first expense log for one person: add what you spend each day, see the month's total against a budget, and where it went by category. Built for iPhone Safari (add it to the home screen), works anywhere.

Next.js 16 (App Router, Cache Components) on Vercel, Supabase Postgres as the database. Amounts are whole Vietnamese dong.

## How it fits together

- Code is grouped by feature in `features/` (expenses, categories, budget, settings, shortcuts-api); `app/` only has routes. `AGENTS.md` has the full map.
- The browser never talks to Supabase. Pages read on the server and writes go through each feature's `service.ts`, used by both the screens and the API, with the secret key.
- Every table has row level security on with no policies, so the public (anon / publishable) key cannot read or write anything.
- No login: anyone with the URL can use the app. The `/api` endpoints for iPhone Shortcuts need `API_TOKEN`.
- "Today" is taken in `APP_TIMEZONE` (default `Asia/Ho_Chi_Minh`), not the server's UTC clock.
- UI is shadcn/ui with the tokens in `docs/design-system.md`.

## iPhone Shortcuts

Every action is a GET link with `token=<API_TOKEN>`; `GET /api` lists them all. Examples:

```text
/api/expenses/add?amount=35000&category=Cà phê&note=latte&token=...
/api/expenses/delete?id=last&token=...
/api/expenses?token=...            (this month, with total and budget left)
/api/categories/add?name=Ăn trưa&icon=utensils&token=...
```

Replies are JSON with a ready-made `message` for a notification. A step-by-step quick-add Shortcut is in `.claude/skills/expenses/shortcuts-api/index.md`.

## Run locally

Needs Docker for the local Supabase.

```bash
pnpm install
supabase start          # applies supabase/migrations, prints the local keys
cp .env.example .env.local
# set SUPABASE_URL=http://127.0.0.1:54321 and SUPABASE_SECRET_KEY=<the printed secret key>
pnpm dev
```

To try it on a phone, open `http://<your-mac-ip>:3000` on the same Wi-Fi.

## Checks

```bash
pnpm test        # money, date and summary logic (Vitest)
pnpm typecheck
pnpm lint
pnpm build
```

## Deploy

1. Create a Supabase project, then push the schema:

   ```bash
   supabase login
   supabase link --project-ref <project-ref>
   supabase db push
   ```

2. Create the Vercel project and add the environment variables (Production, and Preview if you use it). `pnpm vercel` runs the Vercel CLI with a login kept in `.vercel-cli/` (gitignored), separate from your global one; log in once with `pnpm vercel login`.

   ```bash
   pnpm vercel login
   pnpm vercel link
   pnpm vercel env add SUPABASE_URL production
   pnpm vercel env add SUPABASE_SECRET_KEY production
   pnpm vercel env add API_TOKEN production
   pnpm vercel env add APP_TIMEZONE production
   pnpm vercel --prod
   ```

   `SUPABASE_SECRET_KEY` is the project's secret key (`sb_secret_...`) or legacy `service_role` key from Supabase > Project Settings > API Keys. Never give it a `NEXT_PUBLIC_` prefix.

3. On the iPhone, open the URL in Safari, Share > Add to Home Screen.
