# UI

Design system: `docs/design-system.md` is the source of truth for tokens and rules. Read it before a visual change. Generic guidance: the user's `ui` skill (`--design` for look, `--general` + `references/shadcn.md` for shadcn code).

## Rules that bite

- shadcn first: check `components/ui/` and `pnpm dlx shadcn@latest search <thing>` before writing markup. Add with `pnpm dlx shadcn@latest add <name> -y`.
- Colours only through tokens (`bg-background`, `text-muted-foreground`, `bg-card`...). A new colour or size rule goes into `app/globals.css` or a variant in `components/ui/*`, never a one-off class.
- Inputs stay at 16px text (iOS Safari zooms below that). The shadcn `Input` here was changed to `text-base` at every width and 40px tall; keep it.
- Touch targets 44px: header actions use `Button size="icon-lg"`; primary actions `size="lg"`.
- Option grids use `ToggleGroup type="single" variant="tile"`; guard `onValueChange={(v) => v && set(v)}` because Radix lets the user deselect. The calendar allows it on purpose: tapping the picked day again shows the whole month.
- Icons from lucide only. Inside shadcn components don't size icons; the component does.
- No hover-only affordances; Tailwind v4 `hover:` is already gated to hover devices.
- Copy: sentence case, verbs on buttons, errors say how to fix.

## Direction (user's choice, 2026-12-25)

Receipt, picked over Banknotes and a tear-off Calendar, in black and white (the prototype was blue). Expressive motion, but the bill never slides or scrolls down (removed at the user's request, 2026-12-25). Later the same day they asked for coloured section rules and for the toast to take less space on a phone. Vitest for logic, no Playwright.

Register for home (user's choice from Marked up, Patterns and Register, 2027-01-01): the display and keypad of Register, the pen circle and highlighter of Marked up. `Button` and `Toggle` shrink any svg inside them to 16px unless its class contains `size-`; a stroke with `pathLength` and `vector-effect` at once draws its dashes wrong.

## Motion gotchas (verified 2026-12-25)

- Full motion always plays, even with Reduce Motion on (user's choice, 2026-12-25; their Mac has it on). After adding an animation or a UI library, emulate `prefersReducedMotion: "reduce"` and check that nothing is cut.
- With Cache Components, Next.js hides a left screen and shows it again later, which restarts its CSS animations. `MonthReceipt` drops its animation classes after 1.2s for that reason; do the same for any animation that must not replay.
- Radix `CollapsibleContent` turns transitions off on its own node while it measures, so `components/ui/collapsible.tsx` puts the transition on an inner div and unmounts it after closing. To judge a fold, sample its height per frame: if most of the distance is gone in the first 60ms it looks like a snap.
- Hard loads block chrome-devtools screenshots until the page finishes. To catch a loading state, slow the database and set `location.href` from `evaluate_script`.

## Toast gotcha (verified 2026-12-25)

On phones Sonner makes the toaster 100% wide and then shifts it by the left offset, so a `fit-content` toast lands 16px off centre. `mobileOffset` sets `left: 0, right: 0` for that reason. The Reduce Motion override in `globals.css` names the swipe direction, so change it if the toast moves to another edge.

## Verify

1. `pnpm build && pnpm start` (or `pnpm dev`) against the local DB (topic `data`).
2. Open it at 390x844 mobile with touch, light and dark (chrome-devtools MCP `emulate`, or Safari responsive mode). Check every state you touched: empty, error, loading, long Vietnamese names.
   When you pin something on home, also check the worst case: a six-week month (November 2026) with five or more categories, at 390x844 and 375x667. Measure the day list's `clientHeight`; a screenshot hides that only 24px of it scrolls. Emulation has no safe areas, so an installed iPhone app has about 80px less (verified 2026-12-25).
3. Screenshots go in the scratchpad, never in the repo. The chrome-devtools MCP cannot save there (`filePath` must be inside the workspace, verified 2026-12-25): omit `filePath` and it returns the image inline.
4. Failure states: set the network to Offline in the browser (`emulate`), then tap an arrow, a link and Save; each must stay in the app and show the toast. Chrome keeps a request that is already on its way, so to lose a reply make the fake database close the connection after writing. To make an action throw, wrap `window.fetch` in a `navigate_page` `initScript` and answer POSTs with a 500.
5. A real iPhone is the only check for safe areas, the keyboard and Add to Home Screen; say so if you could not test on one.
