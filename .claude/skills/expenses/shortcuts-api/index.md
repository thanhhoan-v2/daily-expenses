# Shortcuts API

Plain GET links so an iPhone Shortcut can create, read, update and delete with one "Get Contents of URL" action. Code: `features/shortcuts-api/`, routes `app/api/**`. `GET /api` lists every endpoint (from `endpoints.ts`, keep it in sync).

## Auth

None, by the user's decision (2026-12-25): the app has no login either, so the URL is the only protection. Anyone who has it can read, add, change and delete.

## Endpoints

```
GET /api/expenses?month=YYYY-MM                     list (default this month), total, budget left
GET /api/expenses/add?amount=35000&category=Cà phê&note=&date=YYYY-MM-DD
GET /api/expenses/get?id=<id|last>
GET /api/expenses/update?id=<id|last>&amount=&category=&note=&date=   only given fields; note= clears
GET /api/expenses/delete?id=<id|last>
GET /api/categories
GET /api/categories/add?name=Cà phê&icon=coffee
GET /api/categories/update?category=<name|id>&name=&icon=
GET /api/categories/delete?category=<name|id>          archives
```

`category` matches a name case- and accent-form-insensitively, or an id. `amount` accepts `35000` or `35.000`. Every reply is JSON with `ok`; success has a `message` ready for a notification ("Added 35.000 ₫ Cà phê"), failure an `error` that says how to fix it, with status 400/401/404/409/500.

## iPhone Shortcut: quick add

1. Get Contents of URL: `https://daily-expenses-beta.vercel.app/api/categories` → Get Dictionary Value `names` → Choose from List.
2. Ask for Input (Number) "Amount".
3. URL Encode the chosen category (Vietnamese names need it).
4. Get Contents of URL: `https://daily-expenses-beta.vercel.app/api/expenses/add?amount=<Provided Input>&category=<URL Encoded Text>`.
5. Get Dictionary Value `message` → Show Notification.

Undo: a one-step shortcut opening `.../api/expenses/delete?id=last`. Month check: `.../api/expenses` → `message`.

## Test locally

Start the app and curl each endpoint (quote URLs in zsh, `?` globs). Check status codes and `message`, then confirm the row in the DB or the home screen.
