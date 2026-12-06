#!/bin/sh
# Blocks the agent's `git commit` unless `npm run verify` passes (CLAUDE.md rule 4).
cmd=$(jq -r '.tool_input.command // ""')
case "$cmd" in *"git commit"*) ;; *) exit 0 ;; esac
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if ! out=$(npm run verify 2>&1); then
  printf 'Commit blocked: npm run verify failed. Fix the cause, then commit.\n%s\n' "$(printf '%s' "$out" | tail -20)" >&2
  exit 2
fi
