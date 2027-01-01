# Design system

Receipt, in black and white: every screen is a printed bill. Black ink on white paper over a grey counter (inverted in dark mode). Home is a cash register (user's choice from three prototypes, 2027-01-01): the paper hangs from its display, and you mark it with a pen and a highlighter. The other screens keep the plain slot. Built on shadcn/ui (Radix base, Nova preset) and Tailwind v4. Tokens live in `app/globals.css`; component variants in `components/ui/*`. If this file and the code disagree, fix one of them in the same change.

## Colour tokens

Use the Tailwind name, never a hex value or `dark:` override. The theme follows the phone's light/dark setting (`prefers-color-scheme`).

| Token (class) | Light | Dark | Use |
|---|---|---|---|
| `background` | #e6e6e6 | #000000 | The counter behind the paper |
| `card` | #ffffff | #161616 | The paper: receipts, forms |
| `foreground` | #111111 | #ededed | Ink: text, icons |
| `slot` | #111111 | #3a3a3a | The printer slot (Settings) |
| `display`, `display-foreground`, `-muted`, `-dot`, `-edge`, `-destructive` | dark | the same | The register display and its lamps, a dark screen in both themes |
| `pen` | #1f4fd8 | #8db4ff | The circle around the picked day, nothing else |
| `marker` | #ffe45c | #6b5a00 | The highlighter on the picked category, nothing else |
| `muted` | #f0f0f0 | #262626 | Icon tiles, skeletons, pressed rows |
| `muted-foreground` | #5c5c5c | #a1a1a1 | Secondary text (4.5:1 on paper and counter) |
| `subtle-foreground` | #737373 | #8a8a8a | Placeholders, chevrons (on paper only) |
| `primary` / `primary-foreground` | #111 / #fff | #ededed / #000 | The one main action per screen; selected tiles |
| `border` | #c4c4c4 | white 24% | Dashed rules, dot leaders, tile edges |
| `input` | #8f8f8f | white 42% | Edges of inputs and outline buttons (3:1) |
| `destructive` | #cf2e33 | #ff6b6f | Errors, delete, over budget. Status only |
| `rule-blue` | #2563eb | #60a5fa | Rule under the calendar on home, and between sections in Settings |
| `rule-amber` | #d97706 | #fbbf24 | Rule between the categories and the day list |
| `text-spend` | the picked color, lightness at most 0.53 | lightness at least 0.75 | Day totals by range. The user picks ranges and colors in Settings (`SpendRange`, defaults in `summary.ts`); `spendStyle` sets the color and the class keeps it readable |

No brand hue. Colour carries status, the two section rules and the spending level of a day total. Single expenses and category totals stay in ink.

## Type

IBM Plex Mono (latin + vietnamese subsets), weights 400/500/600. It is wide: about 35 characters fit a receipt line, so long notes truncate. Sizes: 11 (calendar days and their key), 13 (category under a note, tile labels), 14 (secondary, breakdown), 15 (expense lines), 16 (body, every input), 46 high lamps (amounts on the display), 48 (amount entry, 30 when long). Money uses `tnum` and the short form everywhere: 45k, 1tr2, never 45.000 ₫ (user's choice, 2026-12-25). Sentence case; no all-caps labels.

## Shape and space

`--radius` 0.25rem: nearly square. Paper is inset 20px from the screen edge with 16px padding; its bottom edge is torn (`receipt-torn`). Sections are split by `ReceiptRule`, not boxes. Shadows only on toasts, and the 2px edge under a keypad key.

## Components and project variants

| Need | Use |
|---|---|
| The register display | `RegisterDisplay` with `DotMatrix` (`lib/dot-matrix.ts` draws the 5x7 lamps). One big amount: the month, the picked day or category, or what is being typed; the line above says which. A screen reader gets the amount as text |
| Add an expense | `Keypad` on home: type thousands, tap a category, saved on the picked day or today. The calendar and categories make room, so the new line is seen printing. "Note or date" opens the form with the amount and day filled in. Without categories Add expense opens the form |
| A screen on paper | `Receipt` + `ReceiptPaper` (`components/receipt.tsx`); home uses `MonthReceipt`, which also decides what to animate |
| Name ..... value | `Leader` between the two, inside an `items-baseline` flex row |
| Section break | `ReceiptRule tone="blue"` or `"amber"`, one tone per kind of section |
| Main action | `Button size="lg"` full width in a bar fixed to the bottom (48px) |
| Other buttons | The default size, 44px |
| Header action | `Button variant="ghost" size="icon-lg"` (44px, round) |
| Submit | `SubmitButton pending={...}` (spinner included) |
| Money left | On the display: "You have 24tr855", red below zero. Always the current amount, whichever month is open; an expense dated later comes off on its date. While any is planned, `MoneyLines` on the paper says what is left once all are paid: "7tr9 after planned expenses" |
| Monthly budget | A line on the paper, only when set: "278k left of 5tr a month", or red "700k over monthly budget" |
| Category budget | One 13px line under the category on home: "200k left of 500k", or red "50k over budget". Only categories with spending show |
| Pick one of a set | `ToggleGroup type="single" variant="tile"` with `size="tile"` (categories, 72px, names on up to two lines) or `size="icon-tile"` (icons, 44px). Selected = inverted |
| Categories on home | `CategoryBreakdown`: `ToggleGroup` with `variant="line" size="line"`, rows at least 32px tall. Tapping one highlights it with the marker and shows only that category in the calendar, the day list and the display; tapping it again shows all. Combines with a picked day |
| Text, date, money input | `Field` + `FieldLabel` + `Input` / `InputGroup`. Money fields take thousands, right-aligned against a "k" addon. 40px tall, 16px text, an outline on the paper in light and dark, never a grey fill |
| Past notes | One row under Note that is always there and scrolls sideways, with a hint until a category is picked, so picking one never moves the tiles |
| Section title in Settings | 16px semibold, for a heading and for a label that heads its section |
| Month as calendar | `MonthCalendar`, always on home (user's choice, 2026-12-25; it replaced the barcodes): `ToggleGroup` with `variant="pen" size="day"`, Monday first. Day total rounded with `formatCompactVnd`, in its range's colour, with a key under the grid. Only days with spending have a box, so the amounts stand out; an empty day is just its number and can still be tapped. Today has an ink border. No day is picked at first; tapping one circles it (`PenRing`) and lists only that day, tapping it again lists the month |
| Reload | `ReloadButton` in the header: turns at least once, stays silent on success, toast on no connection |
| Month as text | `Textarea` straight on the paper without a frame (the caret shows the focus), a row of category buttons that set the caret's line, a one-line summary ("2 added, 1 deleted"), and a save button that turns red and needs a second tap when anything is deleted |
| Expandable row | `Collapsible` with an `Item` trigger, dashed dividers |
| Form error | `FieldError` on the field; `Alert variant="destructive"` above the submit button for a whole-form error, so the sticky bar never hides it |
| Confirmation | `ConfirmButton` (tap twice) instead of a dialog |
| Saved / removed | `toast.success()` (Sonner): a small pill at the bottom, 2 seconds, never a full-width bar |
| Undo a delete | `offerUndo`: "Expense deleted" with a 44px Undo button for 6 seconds, raised above Add expense so both stay usable. The second tap on Delete stays. A failed undo offers Try again |
| No connection | `OfflineToast` (in the layout): "No connection. Waiting to reconnect." for 4 seconds when the connection drops and again on each tap of a link or a save while it is down. Never kept on screen: it would cover Add expense. What was tapped waits (blinking light, loading shapes, spinner on the button) and goes through once the connection is back |
| A save that fails | The form stays with what was typed and the error shows above the button; wrap a server action called outside `useFormAction` in `settled()` |
| Link to a screen that is not preloaded | `IntentLink`: loads from the moment a finger is on it; give the link `has-[[data-pending]]:bg-muted` so it stays pressed until the screen opens |
| Loading | `HomeLoading` on home (lamps off, still paper, blinking light); `LoadingRows` while another month opens; `Skeleton` shapes for forms and settings. A loading sheet keeps its header with `CloseButton`, so a slow screen can be left |
| Nothing yet | `Empty` with a title that names what is missing and a line that says what to do |

## Mobile Safari rules

- Inputs at 16px or iOS zooms in; never disable zoom.
- `viewport-fit=cover`; pad with `env(safe-area-inset-*)` (`pt-safe`, `Receipt`, bottom bars).
- `100dvh` for full-height screens.
- Home does not scroll: display, header, calendar and categories stay put and only the day list scrolls (user's choice, 2026-12-25). To leave the list room, day cells are 40px tall (36px in a six-week month) and the categories take at most 11dvh, then scroll inside themselves. They and the day list have `scroll-fade` on the edge that has more; it uses the animation property, so an entrance animation goes on an inner element. Day titles leave the year out, the month title has it. The list keeps a minimum height; when it does not fit, the part above scrolls up under the header. Under 52rem of height (`roomy:` variant) the categories scroll with the day list. The month arrows sit on both sides of Add expense, not in the header; an arrow with nowhere to go is disabled, so the row keeps its shape. Under 32rem of height (`tall:` variant, a phone on its side) the page scrolls instead.
- No tap highlight; hover styles only on hover devices (Tailwind v4 default).
- `theme-color` per scheme in `app/layout.tsx` matches `background`.

## Motion

Expressive, but each move says what changed. Transform, opacity and clip-path only (collapsibles animate height); no library.

| Moment | Motion |
|---|---|
| Loading home | The paper stays still; the light on the display pulses until data arrives |
| First view | The receipt fades in in place (200ms), no slide |
| Opening another month | The month name and the empty calendar switch at the tap; the lamps go off, the light pulses and grey shapes fade in after 120ms, so a month already on the phone shows none. Then only the amounts and the list fade in (200ms) |
| After a save or delete | No reprint: the total counts from the old amount, a new line wipes in from the left (450ms) |
| Opening / closing a form | Sheet slides up (380ms) / down (280ms) over the still home screen |
| Settings, both ways | Swaps in place: the new paper fades in and settles from 98% to full size (280ms) while the old one fades out. No sideways slide (removed at the user's request, 2026-12-25) |
| Opening / closing settings rows | `Collapsible`: height and opacity over 320ms with `--ease-fold` |
| Picking a day | The pen draws the circle (380ms) |
| Picking a category | The highlighter swipes across (260ms) |
| Opening the keypad | It rises (320ms, `--ease-drawer`); closing is instant |
| Picking a day or a category | The matching expenses below appear (`animate-appear`) |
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
