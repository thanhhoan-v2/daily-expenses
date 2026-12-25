#!/usr/bin/env python3
"""Build HoanExpense.shortcut from HoanExpense.json. macOS only.

    python3 docs/shortcuts/build.py https://<app address>

The result holds the app's address, which is all that protects the data, so Git ignores it.
"""

import json
import plistlib
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PLACEHOLDER = "https://YOUR-APP-ADDRESS"


def fill(node, address: str):
    """Put the address in. Shortcuts stores where each variable sits in a text, so those positions move with it."""
    if isinstance(node, list):
        return [fill(n, address) for n in node]
    if isinstance(node, str):
        return node.replace(PLACEHOLDER, address)
    if not isinstance(node, dict):
        return node
    out = {k: fill(v, address) for k, v in node.items()}
    text = node.get("string")
    if isinstance(text, str) and PLACEHOLDER in text and "attachmentsByRange" in node:
        start, moved = text.index(PLACEHOLDER), len(address) - len(PLACEHOLDER)
        ranges = {}
        for key, value in out["attachmentsByRange"].items():
            position, length = map(int, re.findall(r"\d+", key))
            ranges[f"{{{position + moved if position > start else position}, {length}}}"] = value
        out["attachmentsByRange"] = ranges
    return out


def main() -> None:
    if len(sys.argv) != 2 or not re.fullmatch(r"https://[\w.-]+", sys.argv[1]):
        sys.exit("Usage: python3 docs/shortcuts/build.py https://<app address, no path>")
    workflow = fill(json.loads((HERE / "HoanExpense.json").read_text(encoding="utf-8")), sys.argv[1])
    target = HERE / "HoanExpense.shortcut"
    with tempfile.TemporaryDirectory() as folder:
        unsigned = Path(folder) / "unsigned.shortcut"
        unsigned.write_bytes(plistlib.dumps(workflow, fmt=plistlib.FMT_BINARY))
        subprocess.run(["shortcuts", "sign", "--mode", "anyone", "--input", str(unsigned), "--output", str(target)], check=True)
    print(f"Built {target}")


if __name__ == "__main__":
    main()
