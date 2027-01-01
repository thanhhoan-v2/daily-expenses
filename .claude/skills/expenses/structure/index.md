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

## Future dates (2026-12-25)

An expense may have any date. Home opens later months up to the last one with an expense (`getLastMonth`). No migration or job is involved: `spentBy` leaves out what is dated after today. `getShownMonth` decides which month `?m=` opens, for both the month and the arrows beside Add expense (`HomeBar`). A month's total and its budget count planned expenses at once; only the balance waits for the date, with "after planned expenses" under it on home counting them all (user's choice).

## Delete and undo (2027-01-01)

Deleting from the form removes the row; `offerUndo` keeps the expense in the browser for 6 seconds and `restoreExpense` writes it back with its old id and `created_at`, so its place in the day and the API's "last" stay right. It never overwrites: if the expense is already back, nothing changes. A new field on expenses must be added to `parseRestoredExpense` too. Deleting in the month text or through the API has no undo. The add form does not preselect the default category (user's choice): a wrong category is easy to miss.

## Month as text (`/edit?m=YYYY-MM`)

The whole month as plain text, opened from the pencil on home: `25/12` headings, then lines like `45k phở bò #Ăn uống`. `month-text.ts` (pure, tested) writes the text, reads it and works out what was added, changed or removed; `saveMonthEdit` in `service.ts` applies it.

- The comparison is with the expenses the screen opened with, never the current database, so an expense a Shortcut adds meanwhile is not deleted.
- New lines get their id in the browser and are upserted, so retrying a failed save cannot add them twice.
- `MonthTextForm` needs its key: Next.js keeps a closed screen's state, and old text compared with new expenses would read as deletes.
- Category of a line: the typed `#name`, else the last category used for that note, else the default category from Settings, else the line is flagged. A mistyped `#name` is always flagged.
- Amounts are stored in thousands (45 = 45.000 ₫, the way the user logs; decided 2026-12-25). Fields take thousands and print "k" beside the number. The text editor and the API share `parseShortVnd`: a bare number under 10.000 is thousands (`45`, `1800`), anything written in full (`45.000`, `45000`, `9000đ`) is dong and rounds to a thousand. Nothing under 1.000 ₫ can be stored.
- A new field on expenses must be added to the line format too, and to the round trip test.

## Home

Home is a register (2027-01-01). `RegisterProvider` (`register.tsx`) holds the picked day, the picked category, whether the keypad is open and the digits typed. It sits above `MonthReceipt`, which gets a new key and is made anew after every save. `useShownDays` turns the picks into what is shown, for the display (`MonthDisplay`) and the paper (`MonthBody`) alike; the month arrows clear them. The category filters the calendar totals and the day list (`daysInCategory`), the day filters the list further; the balance, budgets and percentages always cover the whole month (user's choice, 2027-01-01). The calendar always shows except while the keypad is open; the barcodes, the month-name button and the separate calendar view were removed at the user's request (2026-12-25). Money added in Settings only raises the balance; it has no date, so there are no income or difference totals.

`Keypad` saves through `addExpenseAction`, which stays on home; the form uses `saveExpenseAction`, which goes back to the month. Both send a `newId`. "Note or date" opens `/new?amount=&on=` (`formUrl`, read by `parseFormStart`). The keypad's height is also the bottom padding in `HomeMain`; change both.

### Opening another month

Months are one page with a different `?m=`, so Next.js keeps the old month on screen until the new one has arrived and never shows the `<Suspense>` fallback (verified 2027-01-01). `MonthNavProvider` (`month-nav.tsx`) holds the month being opened in `useOptimistic`, and `MonthBody`, `MonthReceipt` and `AddExpenseBar` read it: the title, grid and arrows move at the tap, several taps in a row add up. Anything new on home that depends on the month needs a loading shape there. `monthUrl` gives this month the plain `/`, which is already in memory.

## Add a feature

Create `features/<name>/` with only the files it needs, following the same names. Cross-feature imports go through another feature's `data.ts`, `types.ts` or `components/`, never its `service.ts` internals or `db`. Pure logic gets a `*.test.ts` next to it (Vitest picks up `features/**`).

## Moving or splitting files

Behaviour must not change: run `pnpm test && pnpm typecheck && pnpm lint && pnpm build` before and after. Update `AGENTS.md` Layout and this file in the same change.

## Data use, caching and reloading

The user pays for 4G data, so every request has to earn its place (2026-12-25).

- `staleTimes` in `next.config.ts` keeps visited screens in memory for the session; coming back to one costs no download. Saves (`revalidatePath`) and `router.refresh()` clear them all.
- `useAutoReload` (`hooks/use-reload.ts`) keeps home correct: `/api/version?month=&have=` answers 204 with no body when nothing changed, about 0.3 KB. It runs every 5 seconds while the app is visible and touched in the last 2 minutes, and at once on return. Only a different version triggers `router.refresh()`.
- Anything new that home shows must go into `getMonthVersion` (`features/expenses/version.ts`), or the open app will not notice it change.
- Never call `router.refresh()` without asking for the version first: unchanged costs 0.3 KB instead of home again, and without a connection the refresh would sit waiting.
- Preloaded on open: nothing (2027-01-01, before that 6.2 KB). The keypad is part of home, so the add form is only loaded from the touch on "Note or date". Last month used to be preloaded, but it cost data on every open for a screen that is rarely visited. After an arrow was used, the next month in that direction is preloaded (3 to 6 KB each, 2027-01-01).
- A plain `<Link>` is not free: Next.js preloads the loading shell of every link in view, and again after every save, because a save clears what was preloaded. Edit as text, Settings and the expense lines cost 12 KB on each open and each save that way (measured 2027-01-01 on a local production build: open 17.9 KB to 6.2 KB, one save 29.8 KB to 14.8 KB). They use `IntentLink` (`components/intent-link.tsx`), which preloads from the touch; the screen then opens one round trip later, and the link stays pressed meanwhile. An arrow that is not being browsed has `prefetch={false}`.
- One address per screen: this month is `/`, never `/?m=<this month>`. The client keeps screens by address, so a second address for the same month downloads home again (5.4 KB) and shows its loading paper. Links and redirects back to a month go through `monthUrl`.
- Measure before and after a change with `performance.getEntriesByType("resource")` and `transferSize` on a production build. Live baseline before this work: reopening 20 KB, each return to home 6 KB.
- Without a connection (`experimental.useOffline` in `next.config.ts`, 2027-01-01): a tapped link or a save waits and Next.js sends it once the connection is back, instead of leaving for the browser's error page; `OfflineToast` says so. Next.js sends a waiting save again on its own, so a new expense gets its id in the form (`newId`, upserted by `createExpense`): sent twice, it is stored once. The id is dropped when the form closes, or a form kept with old text could overwrite the expense it made. "Add money" sends the total it was showing (`shown`), and `addStep` skips an add that already went through.
- A server action can also fail outright (a server error, or an action of an older version after a deploy). `useFormAction` and `settled()` (`lib/settled.ts`) turn that into the form's error; without them Next.js replaces the screen with its own error page and what was typed is lost. `settled` must let the redirect through: a successful save arrives in the browser as a thrown redirect.
- The expense form checks its fields in the browser first (`before` in `useFormAction`, with the same `parseNewExpense` the server uses), so "Enter an amount above 0." costs no request.
- To check preloading: run a production build (`next dev` does not preload), open `/`, wait a few seconds and list the `_rsc` entries of `performance.getEntriesByType("resource")`.
