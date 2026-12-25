# Shortcuts API

Plain GET links so an iPhone Shortcut can create, read, update and delete with one "Get Contents of URL" action. Code: `features/shortcuts-api/`, routes `app/api/**`. `GET /api` lists every endpoint (from `endpoints.ts`, keep it in sync).

## Auth

None, by the user's decision (2026-12-25): the app has no login either, so the URL is the only protection. Anyone who has it can read, add, change and delete. These are plain GET links, so anything that opens one runs it (a chat link preview on `delete?id=last` deletes an expense): never paste write links into chats, and test writes on a local app, not the live one.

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

`category` matches a name case- and accent-form-insensitively, or an id. `amount` accepts `35000` or `35.000`. Every reply is JSON with `ok`; success has a `message` ready for a notification ("Added 35.000 ₫ Cà phê"), failure an `error` that says how to fix it, with status 400/404/409/500.

## iPhone Shortcut: quick add

1. Ask for Input (Number) "How much?", with Allow Decimal Numbers off: `parseVnd` drops every non-digit, so `35000.0` becomes 350000.
2. Ask for Input (Text) "Note?" → URL Encode.
3. Ask for Input (Date) "When?", default Current Date → Format Date, custom `yyyy-MM-dd`. Skip this step and `date` to use today.
4. Get Contents of URL: `https://daily-expenses-beta.vercel.app/api/categories` → Get Dictionary Value `names` → Choose from List → URL Encode (Vietnamese names need it). With a single category, put its name in the link instead.
5. Get Contents of URL: `https://daily-expenses-beta.vercel.app/api/expenses/add?amount=<step 1>&note=<step 2>&date=<step 3>&category=<step 4>`.
6. Get Dictionary Value `message` and `error` → Show Notification with both, so a failure is visible.

Undo: a one-step shortcut opening `.../api/expenses/delete?id=last`. Month check: `.../api/expenses` → `message`.

## iPhone Shortcut: log a payment from a screenshot

Extends the user's own shortcut (screenshot trigger, extract text, Use Model, save to the album "Tiền"). Not tested on a phone yet.

- Use Model returns a Dictionary with `amount` in full dong, `note` and `category` (one of `names` from `/api/categories`); amount 0 means not a completed payment.
- The shortcut, not the model, divides by 1.000 (the user logs in thousands), then uses Round Number: the API drops every non-digit, so `45.5` would become 455.
- A Show Alert with Cancel comes before the add: screenshots also show prices, balances and incoming transfers.

## Test locally

Start the app and curl each endpoint (quote URLs in zsh, `?` globs). Check status codes and `message`, then confirm the row in the DB or the home screen.
