---
name: expenses
description: daily-expenses repo know-how - where code lives and how to add a feature (structure); shadcn design system, tokens, mobile Safari rules and visual checks (ui); Supabase schema, migrations, local DB and RLS (data); the GET API and iPhone Shortcuts recipes (shortcuts-api); Vercel deploy, env vars, local Vercel login, Keychain secrets (deploy); saving what a turn learned (learn). Load for any work in this repo. Topics are also commands - /expenses:<topic>.
---

# expenses

Procedures for this repo, one folder per topic. `AGENTS.md` holds the layout and conventions; read it first. When this skill disagrees with the code, the code wins and the topic needs an update in the same change.

1. Invoked as `/expenses:<topic>`: read `<topic>/index.md` and follow it.
2. Otherwise pick the row that matches the task and read only that topic. Load a second one only when the first points to it.
3. After a substantive turn (a feature, a fix, a deploy, a DB change), run `learn/index.md` and end the reply with one `Expenses notes:` line.

| Topic | Use when |
|---|---|
| `structure` | Where code lives, adding a feature or a field end to end, moving files, the service/actions/screens split, preloading and slow navigation |
| `ui` | Any visual change: screens, components, shadcn, tokens, dark mode, icons, copy, iPhone Safari quirks, screenshots |
| `data` | Schema, migrations, Supabase local and cloud, RLS, keys, `.env.local`, seed/cleanup, the categories/expenses/settings tables |
| `shortcuts-api` | The `/api` endpoints, building or debugging an iPhone Shortcut |
| `deploy` | Vercel deploy, env vars, `pnpm vercel` local login, function region and speed, production checks, rollback, secrets in Keychain |
| `learn` | End of a substantive turn: save verified facts into the right topic |

Adding a topic: create `<topic>/index.md` (no frontmatter), add a row above, add `.claude/commands/expenses/<topic>.md`, and add a keyword route in `.claude/hooks/skill_trigger.py`. Update the Agent setup table in `AGENTS.md`.
