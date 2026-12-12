#!/usr/bin/env bash
# PostToolUse(Edit|Write|MultiEdit): after editing app TypeScript, lint that file, run the tests
# that import it and typecheck. On failure the output goes back to Claude (exit 2); quiet on success.
file=$(jq -r '.tool_input.file_path // empty')
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
case "$file" in
  "$root"/app/*.ts | "$root"/app/*.tsx | "$root"/features/*.ts | "$root"/features/*.tsx | \
  "$root"/lib/*.ts | "$root"/components/*.tsx | "$root"/hooks/*.ts) ;;
  *) exit 0 ;;
esac
[ -f "$file" ] || exit 0
cd "$root" || exit 0

fail() {
  echo "$1 after editing ${file#"$root"/}:" >&2
  printf '%s\n' "$2" | tail -40 >&2
  exit 2
}

out=$(pnpm exec eslint --no-warn-ignored "$file" 2>&1) || fail "Lint failed" "$out"
out=$(pnpm exec vitest related "$file" --run --passWithNoTests 2>&1) || fail "Tests failed" "$out"
out=$(pnpm exec tsc --noEmit 2>&1) || fail "Type errors" "$out"
exit 0
