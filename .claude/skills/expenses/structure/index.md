# Structure

## Where things are

Routes in `app/` are thin: a page renders a feature screen inside `<Suspense>`. Logic lives in `features/<feature>/` with fixed file names (`types`, `input`, `data`, `service`, `actions`, `screens/`, `components/`); see the table in `AGENTS.md`.

Data flow for a write:

```
form (client component) ──► actions.ts ("use server") ──┐
                                                        ├─► service.ts ──► input.ts (validate) ──► Supabase
iPhone Shortcut ──► app/api/**/route.ts ──► shortcuts-api ┘
```

Reads: `screens/*.tsx` (server) call `data.ts`, then pass plain props to `components/`. Reads are cached per feature tag (`EXPENSES_TAG`, `CATEGORIES_TAG`, `BUDGET_TAG`); the matching `service.ts` expires the tag after each write, so never write to a table outside its service or the cache goes stale. `getLatestExpense` stays uncached (API "last" must be exact).

## Add a field to expenses (example: a "paid with" field)

1. Migration: `supabase/migrations/<timestamp>_<what>.sql` (topic `data`). Apply locally with `supabase db reset --local`.
2. `features/expenses/types.ts`: add it to `Expense`. `data.ts`: add the column to `EXPENSE_COLS` and `toExpense`.
3. `input.ts`: parse it in `parseNewExpense` and `parseExpenseChange`; add cases to `input.test.ts` first.
4. `service.ts`: map it in `toRow`.
5. UI: `components/expense-form.tsx` (a `Field` with `name`), `actions.ts` (`field(fd, "...")`), `components/day-list.tsx` if shown.
6. API: `features/shortcuts-api/expenses.ts` (query param) and `serialize.ts`; document it in `endpoints.ts` and topic `shortcuts-api`.
7. Checks from `AGENTS.md`, then look at it (topic `ui`).

## Month as text (`/edit?m=YYYY-MM`)

The whole month as plain text, opened from the pencil on home: `25/12` headings, then lines like `45k phở bò #Ăn uống`. `month-text.ts` (pure, tested) writes the text, reads it and works out what was added, changed or removed; `saveMonthEdit` in `service.ts` applies it.

- The comparison is with the expenses the screen opened with, never the current database, so an expense a Shortcut adds meanwhile is not deleted.
- New lines get their id in the browser and are upserted, so retrying a failed save cannot add them twice.
- `MonthTextForm` needs its key: Next.js keeps a closed screen's state, and old text compared with new expenses would read as deletes.
- Category of a line: the typed `#name`, else the last category used for that note, else the default category from Settings, else the line is flagged. A mistyped `#name` is always flagged.
- Amounts are stored in thousands (45 = 45.000 ₫, the way the user logs; decided 2026-12-25). Fields take thousands and print ".000 ₫" beside the number. The text editor and the API share `parseShortVnd`: a bare number under 10.000 is thousands (`45`, `1800`), anything written in full (`45.000`, `45000`, `9000đ`) is dong and rounds to a thousand. Nothing under 1.000 ₫ can be stored.
- A new field on expenses must be added to the line format too, and to the round trip test.

## List or calendar on home

`MonthBody` (client) holds both. Whether the calendar is open lives in a module variable read with `useSyncExternalStore`, not in the URL: it survives a month change and a save, animates without a server round trip, and resets to the list on a full reload. The server renders the summary and the empty state and passes them in. There is no income in the data, so no income or difference totals.

## Add a feature

Create `features/<name>/` with only the files it needs, following the same names. Cross-feature imports go through another feature's `data.ts`, `types.ts` or `components/`, never its `service.ts` internals or `db`. Pure logic gets a `*.test.ts` next to it (Vitest picks up `features/**`).

## Moving or splitting files

Behaviour must not change: run `pnpm test && pnpm typecheck && pnpm lint && pnpm build` before and after. Update `AGENTS.md` Layout and this file in the same change.

## Preloaded screens

The home screen preloads the add form and the previous month with `<Link prefetch={true}>`. The current month stays behind `connection()` so Shortcut writes show up on the next navigation. `/new` awaits `searchParams` only to keep the build off the database.

To check preloading (verified 2026-12-25): run a production build (`next dev` does not preload), open `/`, wait a few seconds, set the browser offline, tap. A preloaded screen still opens with its data.
