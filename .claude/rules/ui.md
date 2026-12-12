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
- Look at the change at 390px wide in light and dark before calling it done.
