# Design system

House mono: black, white and greys, type does the work, edges instead of shadows. Built on shadcn/ui (Radix base, Nova preset) and Tailwind v4. Tokens live in `app/globals.css`; component variants in `components/ui/*`. If this file and the code disagree, fix one of them in the same change.

## Colour tokens

Use the Tailwind name, never a hex value or `dark:` override. The theme follows the phone's light/dark setting (`prefers-color-scheme`).

| Token (class) | Light | Dark | Use |
|---|---|---|---|
| `background` | #ffffff | #000000 | Page |
| `foreground` | #171717 | #ededed | Body text, icons |
| `card` | #fafafa | #0a0a0a | Grouped lists, form panels |
| `muted` | #f0f0f0 | #1a1a1a | Icon tiles, meter track, skeletons |
| `muted-foreground` | #666666 | #a1a1a1 | Secondary text, labels |
| `subtle-foreground` | #737373 | #808080 | Placeholders, chevrons (4.5:1 on background) |
| `primary` / `primary-foreground` | #171717 / #fff | #ededed / #000 | The one main action per screen; selected tiles |
| `border` / `input` | #eaeaea / #e0e0e0 | white 12% / 16% | Dividers, control edges |
| `destructive` | #e5484d | #f2555a | Errors, delete, over budget. Status only |
| `chart-1` to `chart-5` | dark to light grey | light to dark grey | Category shares by rank, biggest darkest |

No brand hue. Colour carries status only.

## Type

Geist (latin + vietnamese subsets), weights 400/500/600. Sizes: 13 (tile labels), 14 (secondary), 16 (body, every input), 20, 24, 32 (month total), 48 (amount entry). Money uses `tnum` (tabular figures). Sentence case; no all-caps labels.

## Shape and space

`--radius` 0.5rem: controls 8px, lists and panels `rounded-xl` (11px). Screen padding 16-20px; sections 32px apart. Shadows only on floating things (the add button, toasts).

## Components and project variants

| Need | Use |
|---|---|
| Main action | `Button size="lg"` full width at the bottom (48px) |
| Header action | `Button variant="ghost" size="icon-lg"` (44px, round) in `PageHeader` |
| Add expense | `Button size="fab"` (56px), bottom-right, above the home indicator |
| Pick one of a set | `ToggleGroup type="single" variant="tile"` with `size="tile"` (categories, 72px) or `size="icon-tile"` (icons, 44px). Selected = inverted |
| Text, date, money input | `Field` + `FieldLabel` + `Input` / `InputGroup` (₫ addon). 40px tall, 16px text |
| List rows | `Item size="sm"` inside a `rounded-xl border bg-card` group, `ItemMedia variant="tile"` for the category icon, `ItemSeparator` between |
| Expandable row | `Collapsible` with an `Item` trigger |
| Form error | `FieldError` on the field; `Alert variant="destructive"` for a whole-form error |
| Confirmation | `ConfirmButton` (tap twice) instead of a dialog |
| Saved / removed | `toast.success()` (Sonner, top-center) |
| Loading | `Skeleton` blocks shaped like the content |
| Nothing yet | `Empty` with a title that names what is missing and a line that says what to do |

## Mobile Safari rules

- Inputs at 16px or iOS zooms in; never disable zoom.
- `viewport-fit=cover`; pad with `env(safe-area-inset-*)` (`pt-safe`, bottom bars).
- `100dvh` for full-height screens.
- No tap highlight; hover styles only on hover devices (Tailwind v4 default).
- `theme-color` per scheme in `app/layout.tsx`.

## Motion

Only what shadcn components do (150-200ms, opacity and transform). No entrance animations; nothing moves on scroll.

## Copy

Buttons say what happens ("Save expense", "Add category"). Errors say how to fix ("Enter an amount above 0 ₫."). One name per action through the flow (Add category → "Category added").
