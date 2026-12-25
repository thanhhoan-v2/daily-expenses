# Design system

Receipt, in black and white: every screen is a printed bill. Black ink on white paper, hanging from a printer slot over a grey counter (inverted in dark mode). Built on shadcn/ui (Radix base, Nova preset) and Tailwind v4. Tokens live in `app/globals.css`; component variants in `components/ui/*`. If this file and the code disagree, fix one of them in the same change.

## Colour tokens

Use the Tailwind name, never a hex value or `dark:` override. The theme follows the phone's light/dark setting (`prefers-color-scheme`).

| Token (class) | Light | Dark | Use |
|---|---|---|---|
| `background` | #e6e6e6 | #000000 | The counter behind the paper |
| `card` | #ffffff | #161616 | The paper: receipts, forms |
| `foreground` | #111111 | #ededed | Ink: text, icons, barcode |
| `slot` | #111111 | #3a3a3a | The printer slot |
| `muted` | #f0f0f0 | #262626 | Icon tiles, skeletons, pressed rows |
| `muted-foreground` | #5c5c5c | #a1a1a1 | Secondary text (4.5:1 on paper and counter) |
| `subtle-foreground` | #737373 | #8a8a8a | Placeholders, chevrons (on paper only) |
| `primary` / `primary-foreground` | #111 / #fff | #ededed / #000 | The one main action per screen; selected tiles |
| `border` | #c4c4c4 | white 24% | Dashed rules, dot leaders, tile edges |
| `input` | #8f8f8f | white 42% | Edges of inputs and outline buttons (3:1) |
| `destructive` | #cf2e33 | #ff6b6f | Errors, delete, over budget. Status only |
| `rule-blue` | #2563eb | #60a5fa | Rule between the summary (or budget) and the categories |
| `rule-amber` | #d97706 | #fbbf24 | Rule between the categories and the day list |
| `text-spend` | the picked color, lightness at most 0.53 | lightness at least 0.75 | Day totals by range. The user picks ranges and colors in Settings (`SpendRange`, defaults in `summary.ts`); `spendStyle` sets the color and the class keeps it readable |

No brand hue. Colour carries status, the two section rules and the spending level of a day total. Single expenses and category totals stay in ink.

## Type

IBM Plex Mono (latin + vietnamese subsets), weights 400/500/600. It is wide: about 35 characters fit a receipt line, so long notes truncate. Sizes: 13 (category under a note, tile labels), 14 (secondary, breakdown), 15 (expense lines), 16 (body, every input), 36 (month total), 48 (amount entry, 30 when long). Money uses `tnum` and the short form everywhere: 45k, 1tr2, never 45.000 ₫ (user's choice, 2026-12-25). Sentence case; no all-caps labels.

## Shape and space

`--radius` 0.25rem: nearly square. Paper is inset 20px from the screen edge with 16px padding; its bottom edge is torn (`receipt-torn`). Sections are split by `ReceiptRule`, not boxes. Shadows only on toasts.

## Components and project variants

| Need | Use |
|---|---|
| A screen on paper | `Receipt` + `ReceiptPaper` (`components/receipt.tsx`); home uses `MonthReceipt`, which also decides what to animate |
| Name ..... value | `Leader` between the two, inside an `items-baseline` flex row |
| Section break | `ReceiptRule tone="blue"` or `"amber"`, one tone per kind of section |
| Main action | `Button size="lg"` full width in a bar fixed to the bottom (48px) |
| Header action | `Button variant="ghost" size="icon-lg"` (44px, round) |
| Submit | `SubmitButton pending={...}` (spinner included) |
| Money left | `BudgetMeters`: a barcode of this month's spending against the money there was before it, "You have 24tr855" under it, all red below zero. Always the current amount, whichever month is open; an expense dated later comes off on its date. While any is planned, a second line says what is left once all are paid: "7tr9 after planned expenses" |
| Monthly budget used | The same barcode below it, only when a monthly budget is set, all red when over |
| Category budget | One 13px line under the category on home: "200k left of 500k", or red "50k over budget". Only categories with spending show |
| Pick one of a set | `ToggleGroup type="single" variant="tile"` with `size="tile"` (categories, 72px) or `size="icon-tile"` (icons, 44px). Selected = inverted |
| Text, date, money input | `Field` + `FieldLabel` + `Input` / `InputGroup`. Money fields take thousands, right-aligned against a "k" addon. 40px tall, 16px text |
| Month as calendar | `MonthCalendar`: `ToggleGroup` with `size="day"`, Monday first. Day total rounded with `formatCompactVnd`, coloured by `spendLevel`, with a key under the grid; the picked day stays in inverted ink. Today has an ink border, the picked day is inverted and its expenses list below. Tapping the month title opens and closes it |
| No money or monthly budget set | `MonthCalendar` in the barcodes' place under "Spent". No day is picked at first; tapping one lists only that day, tapping it again lists the month |
| Reload | `ReloadButton` beside the total: turns at least once, stays silent on success, toast on no connection |
| Month as text | `Textarea` filling the screen, a row of category buttons that set the caret's line, a one-line summary ("2 added, 1 deleted"), and a save button that turns red and needs a second tap when anything is deleted |
| Expandable row | `Collapsible` with an `Item` trigger, dashed dividers |
| Form error | `FieldError` on the field; `Alert variant="destructive"` above the submit button for a whole-form error, so the sticky bar never hides it |
| Confirmation | `ConfirmButton` (tap twice) instead of a dialog |
| Saved / removed | `toast.success()` (Sonner): a small pill at the bottom, 2 seconds, never a full-width bar |
| Loading | `ReceiptLoading` on home (still paper, blinking light); `Skeleton` shapes for forms and settings |
| Nothing yet | `Empty` with a title that names what is missing and a line that says what to do |

## Mobile Safari rules

- Inputs at 16px or iOS zooms in; never disable zoom.
- `viewport-fit=cover`; pad with `env(safe-area-inset-*)` (`pt-safe`, `Receipt`, bottom bars).
- `100dvh` for full-height screens.
- Home does not scroll: header, total, barcode and categories stay put and only the day list scrolls. With the calendar open, the summary and categories are hidden, the calendar stays put and only the picked day's expenses scroll. Past about five categories the breakdown scrolls inside itself, with `scroll-fade` on the edge that has more. When the calendar stands in for the barcodes, it stays put with the header, the total and the categories, and only the day list scrolls (user's choice, 2026-12-25). To leave the list room, its day cells are 40px tall (36px in a six-week month) and the categories take at most 11dvh, then scroll inside themselves. Under 52rem of height (`roomy:` variant) the categories scroll with the day list, or it would have no room. The month arrows sit on both sides of Add expense, not in the header; an arrow with nowhere to go is disabled, so the row keeps its shape. Under 32rem of height (`tall:` variant, a phone on its side) the page scrolls instead.
- No tap highlight; hover styles only on hover devices (Tailwind v4 default).
- `theme-color` per scheme in `app/layout.tsx` matches `background`.

## Motion

Expressive, but each move says what changed. Transform, opacity and clip-path only (collapsibles animate height); no library.

| Moment | Motion |
|---|---|
| Loading home | The paper stays still; the slot light pulses until data arrives |
| First view, or another month | The receipt fades in in place (200ms), no slide; barcode bars grow one after another |
| After a save or delete | No reprint: the total counts from the old amount, a new line wipes in from the left (450ms) |
| Opening / closing a form | Sheet slides up (380ms) / down (280ms) over the still home screen |
| Settings, both ways | Swaps in place: the new paper fades in and settles from 98% to full size (280ms) while the old one fades out. No sideways slide (removed at the user's request, 2026-12-25) |
| Opening / closing the calendar, settings rows | `Collapsible`: height and opacity over 320ms with `--ease-fold`; the summary folds up while the calendar unfolds. The arrow turns in step |
| Picking a day | The day's expenses below appear (`animate-appear`) |
| Press | Buttons and tiles scale to 0.97 |
| Suggestions, errors, new-category panel | `animate-appear` (220ms fade and 6px rise) |

- Curves: `--ease-out` for things that enter, `--ease-drawer` for sheets and screens, `--ease-fold` for height. Never `animation-direction: reverse` for an exit: it reverses the curve too, so closing starts slowly. Write separate exit keyframes.
- Anything the user can reverse halfway (folds, toggles) uses a transition, not keyframes.
- No `steps()`: motion is continuous (user's choice, 2026-12-25).
- What to animate on home is decided by `receiptChange` (tested), not by the components.
- Screen moves: wrap the page in `Screen` and give the link `transitionTypes={["sheet-open" | "sheet-close" | "swap"]}`. The browser's own back gesture does not animate (React skips it).
- `prefers-reduced-motion` is ignored on purpose: every animation plays in full even with Reduce Motion on. Do not add a fallback. Sonner has its own, undone at the end of `globals.css`; check any new library for one.

## Copy

Buttons say what happens ("Save expense", "Add category"). Errors say how to fix ("Enter an amount above 0."). One name per action through the flow (Add category → "Category added").
