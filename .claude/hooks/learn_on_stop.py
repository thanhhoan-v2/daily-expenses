#!/usr/bin/env python3
"""Stop: after a substantive turn, ask once for the skill's learn step.

Blocks the stop one time when this turn used several tools, changed code or ran
supabase/vercel, and the last reply has no "Expenses notes:" line. Never blocks twice in a
row (stop_hook_active), and skips turns that edited the skill itself.
"""

import contextlib
import json
import re
import sys

MIN_TOOLS = 5
SKILL_PATH = re.compile(r"\.claude/(skills|commands)/expenses(/|\b)")
CODE_PATH = re.compile(r"/(app|features|lib|components|hooks|supabase)/")
STRONG_BASH = re.compile(r"\bsupabase\b|\bvercel\b|pnpm (build|test)\b")
EDIT_TOOLS = {"Edit", "Write", "MultiEdit", "NotebookEdit"}
HAS_LINE = re.compile(r"(?im)^\W*expenses notes:")


def is_user_prompt(row: dict) -> bool:
    if row.get("type") != "user" or row.get("isSidechain"):
        return False
    content = row.get("message", {}).get("content")
    if isinstance(content, str):
        return not content.startswith("Stop hook feedback:")
    if isinstance(content, list):
        kinds = {x.get("type") for x in content if isinstance(x, dict)}
        return "tool_result" not in kinds and "text" in kinds
    return False


def scan(path: str) -> dict | None:
    rows = []
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                with contextlib.suppress(json.JSONDecodeError):
                    rows.append(json.loads(line))
    except OSError:
        return None
    start = max((i for i, r in enumerate(rows) if is_user_prompt(r)), default=-1)
    turn = {"tools": 0, "strong": False, "skill_edit": False, "last": ""}
    for row in rows[start + 1 :]:
        if row.get("type") != "assistant" or row.get("isSidechain"):
            continue
        for item in row.get("message", {}).get("content") or []:
            if not isinstance(item, dict):
                continue
            if item.get("type") == "text" and item.get("text", "").strip():
                turn["last"] = item["text"]
            if item.get("type") != "tool_use":
                continue
            turn["tools"] += 1
            name, inp = item.get("name", ""), item.get("input") or {}
            target = str(inp.get("file_path", ""))
            if name in EDIT_TOOLS and SKILL_PATH.search(target):
                turn["skill_edit"] = True
            elif name in EDIT_TOOLS and CODE_PATH.search(target):
                turn["strong"] = True
            elif name == "Bash" and STRONG_BASH.search(str(inp.get("command", ""))):
                turn["strong"] = True
    return turn


def main() -> None:
    try:
        data = json.load(sys.stdin)
    except json.JSONDecodeError:
        return
    if data.get("stop_hook_active"):
        return
    turn = scan(str(data.get("transcript_path", "")))
    if not turn or turn["skill_edit"] or turn["tools"] < MIN_TOOLS or not turn["strong"]:
        return
    if HAS_LINE.search(turn["last"]):
        return
    json.dump(
        {
            "decision": "block",
            "reason": (
                "Before finishing, run the learn step of the repo skill: read "
                ".claude/skills/expenses/learn/index.md, save what this turn verified into the right topic, "
                "and end your reply with one 'Expenses notes:' line (or 'Expenses notes: nothing new')."
            ),
        },
        sys.stdout,
    )


if __name__ == "__main__":
    main()
