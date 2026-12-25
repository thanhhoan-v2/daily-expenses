#!/usr/bin/env python3
"""UserPromptSubmit: route a request to the matching topic of the repo skill `expenses`.

Only keywords live here. The topic list is .claude/skills/expenses/SKILL.md; each topic's
one-line purpose is the description in .claude/commands/expenses/<topic>.md.
"""

import json
import re
import sys
from pathlib import Path

COMMANDS_DIR = Path(__file__).resolve().parent.parent / "commands" / "expenses"

# topic -> keyword regex (lowercased prompt); every match is suggested
ROUTES = {
    "ui": r"\bui\b|design|shadcn|tailwind|\bcss\b|colou?r|dark ?mode|light ?mode|button|icon|screen|layout|spacing"
    r"|font|toast|skeleton|empty state|safari|iphone (layout|screen)|notch|home screen|looks?\b|style",
    "data": r"supabase|migration|schema|\btable\b|column|database|\bdb\b|\brls\b|\bsql\b|postgres|seed|row level",
    "shortcuts-api": r"shortcut|\bapi\b|endpoint|\btoken\b|curl|siri|automation|via url|by url|webhook",
    "deploy": r"deploy|vercel|production|\bprod\b|env(ironment)? ?var|\bslow|latency|\bregion\b|loading time|\benv\b|domain|rollback|release|go live",
    "structure": r"where (is|does|do|should)|structure|folder|refactor|new feature|add (a |an )?(feature|field)"
    r"|move (the )?file|architecture|split (the )?file|code ?base"
    r"|preload|prefetch|\bslow|navigation|loading time",
}


def describe(topic: str) -> str:
    try:
        text = (COMMANDS_DIR / f"{topic}.md").read_text(encoding="utf-8")
    except OSError:
        return ""
    m = re.search(r'^description:\s*"?(.*?)"?\s*$', text, re.M)
    return m.group(1) if m else ""


def main() -> None:
    try:
        prompt = str(json.load(sys.stdin).get("prompt") or "")
    except (json.JSONDecodeError, AttributeError):
        return
    if re.search(r"(^|\s)/expenses(\b|:)", prompt):
        return  # already invoked by hand
    text = prompt.lower()
    hits = [t for t, pat in ROUTES.items() if re.search(pat, text)]
    if not hits:
        return
    lines = "\n".join(f"- expenses:{t} ({describe(t)})" for t in hits)
    msg = (
        "This request matches the repo skill `expenses`. Before acting, read "
        ".claude/skills/expenses/SKILL.md and the matching topic file(s) (<topic>/index.md); "
        "skip one that does not really fit:\n" + lines
    )
    json.dump({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": msg}}, sys.stdout)


if __name__ == "__main__":
    main()
