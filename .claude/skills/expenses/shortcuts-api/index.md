# Shortcuts API

Plain GET links so an iPhone Shortcut can create, read, update and delete with one "Get Contents of URL" action. Code: `features/shortcuts-api/`, routes `app/api/**`. `GET /api` lists every endpoint (from `endpoints.ts`, keep it in sync).

## Auth

None, by the user's decision (2026-12-25): the app has no login either, so the URL is the only protection. Anyone who has it can read, add, change and delete. These are plain GET links, so anything that opens one runs it (a chat link preview on `delete?id=last` deletes an expense): never paste write links into chats, and test writes on a local app, not the live one.

## Endpoints

```
GET /api/expenses?month=YYYY-MM                     list (default this month), total, budget left, balance
GET /api/expenses/add?amount=35000&category=Cà phê&note=&date=YYYY-MM-DD
GET /api/expenses/add?text=45k phở bò #Em&date=     one line, read like the text editor (`readExpenseLine`)
GET /api/expenses/get?id=<id|last>
GET /api/expenses/update?id=<id|last>&amount=&category=&note=&date=   only given fields; note= clears
GET /api/expenses/delete?id=<id|last>
GET /api/categories
GET /api/version?month=YYYY-MM&have=<version>       polled by the open app; 204 when unchanged
GET /api/categories/add?name=Cà phê&icon=coffee
GET /api/categories/update?category=<name|id>&name=&icon=
GET /api/categories/delete?category=<name|id>          archives
```

`category` matches a name case- and accent-form-insensitively, or an id. On `add`, a missing category or `Default` means the default category from Settings (an error if none is set). `/api/categories` returns `choices`: "Default (Em)" first when one is set, then the other names; `add` accepts that label. `date` may be in the future. `add` and every failure also return `title` and `body` for a notification; the `body` of `add` has the category and note, then "You have 24tr855" and "278k left this month", each only when set. `amount`: `35`, `35k`, `35.000`, `35000` and `35000đ` all mean 35.000 ₫; a bare number under 10.000 is thousands, so send real dong with a trailing `d` (`9000d`). In replies `amount`, `total`, `budget`, `remaining` and `balance` (the money left now, whatever the month; null when not tracked) are thousands; the `...Text` fields and `message` are short amounts (45k). Every reply is JSON with `ok`; success has a `message` ready for a notification ("Added 35k Cà phê"; messages use short amounts, 100k not 100.000, at the user's request), failure an `error` that says how to fix it, with status 400/404/409/500.

## iPhone Shortcut: quick add

1. Ask for Input (Number) "How much?" in thousands, with Allow Decimal Numbers off: `45.5` is refused.
2. Ask for Input (Text) "Note?" → URL Encode.
3. Ask for Input (Date) "When?", default Current Date → Format Date, custom `yyyy-MM-dd`. Skip this step and `date` to use today.
4. Get Contents of URL: `https://daily-expenses-beta.vercel.app/api/categories` → Get Dictionary Value `names` → Choose from List → URL Encode (Vietnamese names need it). With a single category, put its name in the link instead.
5. Get Contents of URL: `https://daily-expenses-beta.vercel.app/api/expenses/add?amount=<step 1>&note=<step 2>&date=<step 3>&category=<step 4>`.
6. Get Dictionary Value `message` and `error` → Show Notification with both, so a failure is visible.

Undo: a one-step shortcut opening `.../api/expenses/delete?id=last`. Month check: `.../api/expenses` → `message`.

## iPhone Shortcut: HoanExpense (log a payment from a screenshot)

Source, build script and steps: `docs/shortcuts/` (`HoanExpense.json`, version 4). The repo is public, so the source holds a placeholder instead of the app address and the built file is gitignored.

Built from the user's own shortcut (screenshot trigger, extract text, Use Model True/False, save to an album, since removed) by editing its JSON and signing it on the Mac. The user ran the first version on their phone and it works (2026-12-25); the version that asks for note and category is not tested yet.

- The True/False question asks for a completed outgoing payment; a second Use Model returns a Dictionary with `amount` in full dong and `note`.
- The Shortcut divides the amount by 1.000, rounds it and adds "k". It shows that text and sends the same text to the add link, so what the user sees is what is saved.
- Apple's model is fine for the user (2026-12-25). "Ask Claude" is an action of the iPhone Claude app only; the Mac app does not have it and its action ID is not documented (checked 2026-12-25). Get the ID from a shared one-action shortcut before writing it into a file.
- One Ask for Input holds the whole line ("45k phở bò"), to accept, fix or add `#category` to; it goes to `add?text=`. No success notification (user's choice, 2026-12-25), but a Show Alert appears when the reply has an `error`, so a failed save is never silent.
- To edit a shared shortcut: `https://www.icloud.com/shortcuts/api/records/<id>` gives `fields.shortcut.value.downloadURL` (a plist); convert with `plutil`, change it, then `shortcuts sign --mode anyone --input in.shortcut --output out.shortcut`.

## Test locally

Start the app and curl each endpoint (quote URLs in zsh, `?` globs). Check status codes and `message`, then confirm the row in the DB or the home screen.
