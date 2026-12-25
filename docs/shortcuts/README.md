# HoanExpense

iPhone Shortcut that logs a payment from a screenshot. Version 4, built 2026-12-25.

1. Runs on every screenshot and reads its text.
2. Apple's model decides whether it shows one completed payment. If not, it stops.
3. The same model reads the amount and a short note. The Shortcut divides the amount by 1.000, rounds it and adds "k".
4. One box, "Add this expense?", holds `45k phở bò`. Accept it, fix it, or add `#category`. Without one, the app uses the category last used for that note, then the default from Settings. Cancel adds nothing.
5. It opens `/api/expenses/add?text=...`. Success is silent; a failure shows "Not saved" and the reason.

## Install

```bash
python3 docs/shortcuts/build.py https://<app address>
open docs/shortcuts/HoanExpense.shortcut
```

The Shortcut takes its name from the file. Delete older copies afterwards, or each of them runs on every screenshot.

## Change it

Edit `HoanExpense.json` and build again. In each text, `attachmentsByRange` says at which character a variable sits (UTF-16, counted from 0), so moving words means updating those numbers. Never commit the built file or the real address.
