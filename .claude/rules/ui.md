---
paths:
  - "app/**/*.tsx"
  - "components/**/*.tsx"
  - "features/**/components/**"
  - "features/**/screens/**"
  - "app/globals.css"
---

# UI rules

- Follow `docs/design-system.md`; load skill topic `expenses:ui` for anything beyond a copy tweak.
- shadcn components from `components/ui` before custom markup; semantic tokens only, no raw colours or `dark:` overrides.
- Inputs keep 16px text; touch targets 44px; Vietnamese text must render (Geist latin + vietnamese subsets).
- Home preloads nothing on open; the add form is preloaded from the touch: use `getToday()` there, never `connection()` or an uncached read, or the preload silently stops. The current month keeps `connection()`. Mobile data costs the user money: add no request or preload without a reason; a new link on home is an `IntentLink`, a plain `Link` preloads. Check: skill topic `expenses:structure`.
- Look at the change at 390px wide in light and dark before calling it done.
