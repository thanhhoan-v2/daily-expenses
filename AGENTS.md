# AGENTS.md

Guidance for AI coding agents in `daily-expenses`. Keep entries short and imperative; the repo skill `.claude/skills/expenses` holds the procedures.

## What this is

A one-person expense log for iPhone Safari (added to the home screen). Next.js 16 App Router with Cache Components on Vercel, Supabase Postgres as the database, shadcn/ui (Radix, Nova preset) on Tailwind v4. Amounts are whole thousands of Vietnamese dong; "today" is Asia/Ho_Chi_Minh. No login: the browser never talks to Supabase, the server does with the secret key. iPhone Shortcuts reach the same data through an open GET API (`/api`).

## Layout

| Path | Role |
|---|---|
| `app/` | Routes only. Each page wraps a feature screen in `<Suspense>`; `app/api/**/route.ts` files call `features/shortcuts-api`. No logic here |
| `features/<feature>/` | Everything for one feature. Same file names in each, so you always know where to look (below) |
| `features/expenses/` | Expenses, the expense form, home (register display, keypad, calendar, categories, day list), day colors, and the month as editable text (`/edit`, `month-text.ts`) |
| `features/categories/` | Categories, icon set, icon and category pickers, settings rows |
| `features/budget/` | The money you have (a balance that runs across months) and the optional monthly budget (`settings` table, id 1) |
| `features/settings/` | Settings screen composing the money you have, monthly budget, day colors and categories |
| `features/shortcuts-api/` | JSON shapes and handlers for `/api/*` (iPhone Shortcuts) |
| `components/ui/` | shadcn components. Project-specific variants live here (button `icon-lg`, toggle `tile`, item media `tile`) |
| `components/` | App-wide pieces that are not shadcn: `receipt.tsx` (slot, paper, rule, leader, loading), `screen.tsx` (page transitions), `page-header.tsx`, `submit-button.tsx`, `confirm-button.tsx`, `close-button.tsx` (leaves a loading sheet), `intent-link.tsx` (a link preloaded from the touch), `offline-toast.tsx`, `register-display.tsx` and `dot-matrix.tsx` (the display on home), `app-icon.tsx` |
| `hooks/` | Client hooks shared across features (`use-vnd-digits.ts`, `use-form-action.ts`) |
| `lib/` | Framework-free helpers: `money.ts`, `dates.ts`, `result.ts`, `ids.ts`, `form-data.ts`, `count-up.ts`, `dot-matrix.ts`, `utils.ts` (cn); `db.ts` is the server-only Supabase client, `today.ts` the cached "today" for preloaded screens, `settled.ts` turns a server action that throws into a form error |
| `supabase/migrations/` | Schema, in order. Never edit an applied migration; add a new one |
| `docs/design-system.md` | Tokens, components and visual rules |
| `.claude/` | Repo skill, commands, rules and hooks (see Agent setup) |

### Inside a feature folder

| File | Holds | Imports allowed |
|---|---|---|
| `types.ts` | Domain types | none |
| `input.ts` (+ `.test.ts`) | Pure validation of raw strings into typed input, returning `Result` | `lib/` |
| `data.ts` | Reads (`server-only`) and row-to-type parsing | `lib/`, own `types` |
| `service.ts` | Writes (`server-only`): validate with `input.ts`, write, map DB errors to `Result`. The single write path for UI and API | `data`, `input`, `lib/` |
| `actions.ts` | `"use server"` wrappers for forms: call the service, then `revalidatePath`/`refresh`/`redirect` | `service` |
| `screens/` | Async server containers: fetch, then render components | `data`, `components` |
| `components/` | Presentational, props-only. Client components call `actions` | `components/ui`, `lib/` |

Rules: a write goes through `service.ts` so the form and the API behave the same. Validation lives in `input.ts` and has tests. Components never import `data.ts` or `db`.

## Commands

```bash
pnpm dev                 # local app (needs SUPABASE_URL + SUPABASE_SECRET_KEY)
pnpm test                # Vitest: lib/** and features/** *.test.ts
pnpm typecheck           # next typegen + tsc
pnpm lint
pnpm build
pnpm vercel <args>       # Vercel CLI with this repo's own login (.vercel-cli/, gitignored)
supabase start           # local DB in Docker (see skill topic data for the PostgREST pin gotcha)
```

Done means: `pnpm test`, `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and any UI change was looked at in a browser at 390px wide in light and dark.

## Conventions

- Next.js 16 with `cacheComponents`: request data (`searchParams`, `params`, DB reads) only inside a `<Suspense>` child; call `await connection()` before `new Date()`. A screen that can be preloaded (the add form, other months) uses `getToday()` from `lib/today.ts` instead: anything after `connection()` cannot be preloaded. Read `node_modules/next/dist/docs/` before using an API you are unsure of.
- Forms submit through `hooks/use-form-action.ts` (`startTransition` + `useActionState`, not `<form action>`) so React 19 does not clear the fields when the server returns an error. Actions take `(fd)` and return `FormState`. A server action called any other way is wrapped in `settled()` (`lib/settled.ts`), or a failed request replaces the screen with Next.js's error page.
- Links: home preloads nothing on open. A link to another screen uses `IntentLink`, not `Link`: Next.js preloads every plain link in view, again after each save. A link or redirect back to a month uses `monthUrl`, so this month is always `/` (skill topic `structure`, Data use).
- Interface copy: sentence case, buttons say what happens ("Save expense"), errors say how to fix it. English UI; data (category names, notes) is often Vietnamese, so check diacritics render.
- Caching: reads in `data.ts` are `"use cache"` + `cacheTag(<FEATURE>_TAG)` + `cacheLife("hours")`; every successful write in `service.ts` calls `revalidateTag(<tag>, { expire: 0 })` so the form and the API both see their own writes. A new read gets the tag; a new write expires it.
- Money: integers in thousands of dong (45 = 45.000 ₫), `lib/money.ts` only; `formatVnd` writes them short, 45k and 1tr2, on every screen and in the API. Dates: `YYYY-MM-DD` strings via `lib/dates.ts`, never `Date` math in components.
- Secrets: never print or commit them. The DB password lives in the macOS Keychain (skill topic deploy). The hooks block `.env*` edits.
- Finishing work: commit everything before ending the turn (`git status` clean). Split by concern into conventional commits (`feat(scope): ...` title, then bullets), docs and agent setup last. No AI attribution lines in the message (`Co-Authored-By`, `Claude-Session`): a hook refuses the commit. Then always `git push` the current branch, without asking (user's rule, 2026-12-25; it overrides any general "pushes are the user's" rule). A push to `main` deploys to production, so a commit that needs a new migration waits until that migration is live (skill topic `deploy`). Never force-push. If a push is rejected, pull with rebase, rerun the checks and push again.
- Migrations that only add (a column, a table, a backfill of the new column): run `supabase db push` on the live database without asking, then push the code (user's rule, 2026-12-25). Test the SQL on a scratch database, check `--dry-run` lists only the expected files, and verify the live app afterwards. Ask first when a migration drops, renames, deletes or rewrites existing data.
- Manual deploys, Vercel production env changes and live `/api` writes need the user's yes; the guard hook asks. The live API has no token, so a plain `curl` to `/add`, `/update` or `/delete` changes real data.

## Agent setup

| Piece | Where | What it does |
|---|---|---|
| Skill `expenses` | `.claude/skills/expenses/SKILL.md` | Router to one topic: `structure`, `ui`, `data`, `shortcuts-api`, `deploy`, `learn`. Also `/expenses:<topic>` |
| Rules | `.claude/rules/*.md` | Load automatically when you touch matching paths (UI, data, API) |
| Hook: skill trigger | `.claude/hooks/skill_trigger.py` (UserPromptSubmit) | Matches request keywords to a topic and tells you to load it |
| Hook: guard | `.claude/hooks/guard.py` (PreToolUse) | Asks the user before prod deploys, `supabase db push` with a migration that can lose data, remote resets, Vercel prod env changes, force pushes and remote branch deletes, and calls to the live `/api` that add, update or delete; denies `.env*` edits |
| Hook: check on edit | `.claude/hooks/check_on_edit.sh` (PostToolUse) | After a .ts/.tsx edit: eslint on the file, `vitest related`, `tsc`; failures come back to you |
| Hook: learn on stop | `.claude/hooks/learn_on_stop.py` (Stop) | After a substantive turn, asks for the `learn` step and an `Expenses notes:` line |

When code a skill topic describes changes, update that topic in the same change. A new topic gets a row in `SKILL.md`, a `.claude/commands/expenses/<topic>.md` wrapper and a keyword route in `skill_trigger.py`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
