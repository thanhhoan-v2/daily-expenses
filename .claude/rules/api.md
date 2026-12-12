---
paths:
  - "app/api/**"
  - "features/shortcuts-api/**"
---

# Shortcuts API rules

- Every handler starts with `denied(request)`; never return data without the token check.
- Call the feature `service.ts`, never `db` directly, so the API and the app validate the same way.
- Replies: JSON with `ok`, a human `message` on success, an `error` that says how to fix it on failure, `Cache-Control: no-store`.
- Update `features/shortcuts-api/endpoints.ts` and skill topic `expenses:shortcuts-api` with any endpoint change.
