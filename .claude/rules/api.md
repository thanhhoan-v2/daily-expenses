---
paths:
  - "app/api/**"
  - "features/shortcuts-api/**"
---

# Shortcuts API rules

- The API is open on purpose (no token, like the app itself). A handler that ignores `request` calls `await connection()` so it is not prerendered.
- Call the feature `service.ts`, never `db` directly, so the API and the app validate the same way.
- Replies: JSON with `ok`, a human `message` on success, an `error` that says how to fix it on failure, `Cache-Control: no-store`.
- Update `features/shortcuts-api/endpoints.ts` and skill topic `expenses:shortcuts-api` with any endpoint change.
