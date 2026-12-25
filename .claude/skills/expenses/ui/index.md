# UI

Design system: `docs/design-system.md` is the source of truth for tokens and rules. Read it before a visual change. Generic guidance: the user's `ui` skill (`--design` for look, `--general` + `references/shadcn.md` for shadcn code).

## Rules that bite

- shadcn first: check `components/ui/` and `pnpm dlx shadcn@latest search <thing>` before writing markup. Add with `pnpm dlx shadcn@latest add <name> -y`.
- Colours only through tokens (`bg-background`, `text-muted-foreground`, `bg-chart-2`...). A new colour or size rule goes into `app/globals.css` or a variant in `components/ui/*`, never a one-off class.
- Inputs stay at 16px text (iOS Safari zooms below that). The shadcn `Input` here was changed to `text-base` at every width and 40px tall; keep it.
- Touch targets 44px: header actions use `Button size="icon-lg"`; primary actions `size="lg"`.
- Option grids use `ToggleGroup type="single" variant="tile"`; guard `onValueChange={(v) => v && set(v)}` because Radix lets the user deselect.
- Icons from lucide only. Inside shadcn components don't size icons; the component does.
- No hover-only affordances; Tailwind v4 `hover:` is already gated to hover devices.
- Copy: sentence case, verbs on buttons, errors say how to fix.

## Direction (user's choice, 2026-12-25)

The user asked for a new visual direction to replace house mono, with expressive motion (counting totals, growing bars, staggered lists), and Vitest for new logic only, no Playwright. The direction itself is not picked yet; until it is, `docs/design-system.md` still describes the app. Once it ships, update that file (including its Motion section) and delete this one.

## Verify

1. `pnpm build && pnpm start` (or `pnpm dev`) against the local DB (topic `data`).
2. Open it at 390x844 mobile with touch, light and dark (chrome-devtools MCP `emulate`, or Safari responsive mode). Check every state you touched: empty, error, loading, long Vietnamese names.
3. Screenshots go in the scratchpad, never in the repo. The chrome-devtools MCP cannot save there (`filePath` must be inside the workspace, verified 2026-12-25): omit `filePath` and it returns the image inline.
4. A real iPhone is the only check for safe areas, the keyboard and Add to Home Screen; say so if you could not test on one.
