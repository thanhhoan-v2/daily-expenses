#!/usr/bin/env python3
"""PreToolUse: ask the user before actions that change production; refuse .env edits.

"ask" shows the user a confirmation prompt with the reason; the agent cannot skip it.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

ASK = [
    (r"\bvercel\b[^|;&]*(--prod\b|\bpromote\b|\brollback\b)", "deploys or changes production on Vercel"),
    (r"\bvercel\b[^|;&]*\benv\s+(add|rm|remove|update)\b[^|;&]*\bproduction\b", "changes a production env var on Vercel"),
    (r"\bsupabase\s+db\s+reset\b[^|;&]*--linked", "wipes the live Supabase database"),
    (r"\bsupabase\s+projects\s+delete\b", "deletes a Supabase project"),
    (r"\bgit\s+push\b[^|;&]*\s(--force\S*|-f\b|--delete\b|-d\b|--mirror\b|[+:]\S)", "rewrites or deletes history on the remote"),
    (r"\.vercel\.app/api/(expenses|categories)/(add|update|delete)\b", "changes real data through the live API"),
]
DB_PUSH = re.compile(r"\bsupabase\s+db\s+push\b(?![^|;&]*--dry-run)")
DESTRUCTIVE = re.compile(r"\b(drop|truncate|delete\s+from|rename|alter\s+column)\b", re.I)
ROOT = Path(__file__).resolve().parents[2]
ENV_FILE = re.compile(r"(^|/)\.env(\.[\w-]+)?$")


def out(decision: str, reason: str) -> None:
    json.dump(
        {"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": decision, "permissionDecisionReason": reason}},
        sys.stdout,
    )


def risky_migrations() -> list[str]:
    """Migrations not on origin/main yet that can lose data; if git can't say, every one counts as new."""
    folder = ROOT / "supabase" / "migrations"
    listed = subprocess.run(
        ["git", "ls-tree", "--name-only", "origin/main", "supabase/migrations/"], cwd=ROOT, capture_output=True, text=True
    )
    known = {Path(p).name for p in listed.stdout.splitlines()}
    return [f.name for f in sorted(folder.glob("*.sql")) if f.name not in known and DESTRUCTIVE.search(f.read_text(encoding="utf-8"))]


def main() -> None:
    try:
        data = json.load(sys.stdin)
    except json.JSONDecodeError:
        return
    tool, inp = data.get("tool_name", ""), data.get("tool_input") or {}
    if tool == "Bash":
        command = str(inp.get("command", ""))
        for pattern, what in ASK:
            if re.search(pattern, command):
                out("ask", f"This command {what}. Run it only if the user asked for this in this conversation.")
                return
        if DB_PUSH.search(command) and (risky := risky_migrations()):
            out("ask", f"This applies migrations that can lose live data: {', '.join(risky)}.")
    elif tool in {"Write", "Edit", "MultiEdit"}:
        path = str(inp.get("file_path", ""))
        if ENV_FILE.search(path) and not path.endswith(".env.example"):
            out("deny", "Don't edit .env files: they hold secrets. Change .env.example, or pass env vars on the command line.")


if __name__ == "__main__":
    main()
