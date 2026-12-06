---
name: create-pr
description: Open a pull request for the current feature branch with a changeset and a structured description. Use whenever a feature or addition is ready for the user's review.
---

# create-pr

Opens a PR the user can approve. **Never merge, never push to `main`.**

## 1. Preconditions (stop and tell the user if any fail)
- Current branch is not `main`, and all work is committed.
- `git remote get-url origin` exists. If not, ask the user. Creating a remote repo is their call, and it must stay **private**.
- `npm run verify` passes. If it fails, fix the real cause; do not skip.

## 2. Changeset
Run `npx changeset status --since=origin/main`. If this branch has no changeset, write one at `.changeset/<branch-slug>.md`.
Pick the bump from the branch's Conventional Commits (highest wins):

| Commits contain | Changeset |
|---|---|
| `!` or `BREAKING CHANGE` | `major` |
| `feat` | `minor` |
| `fix`, `perf` | `patch` |
| only `chore`/`docs`/`ci`/`test`/`refactor` | empty (frontmatter `---\n---` + summary) |

```md
---
"<name from package.json>": minor
---

One or two sentences, user-facing: what changed and why.
```
Commit it: `chore: add changeset`.

## 3. Gather evidence
- `git log --oneline origin/main..HEAD` for the commit list.
- `git diff --stat origin/main...HEAD` for the files touched.
- Coverage for new and changed files from `coverage/coverage-summary.json` (target ≥70%).
- ADRs added or touched under `docs/adr/`.

## 4. Open the PR
Title: a Conventional Commit summary of the branch (e.g. `feat: generate weekly roster`).
`git push -u origin HEAD`, then `gh pr create --base main --title "<title>" --body-file <tmp>` with this body:

```md
## What this adds
- bullet per user-visible change

## Why
Problem or requirement it addresses. Link ADRs: docs/adr/NNNN-*.md

## How it works
Short notes on the approach and which layers it touches (domain / application / infrastructure / ui / app).

## Verification
- [x] `npm run verify` (lint, typecheck, tests)
- Coverage on new code: NN% (files: …)
- Manual checks done: …

## Not done / known gaps
- what was left out or not verified

## Risks
- what could break, data or security notes

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## 5. After opening
Give the user the PR URL. Watch CI with `gh pr checks --watch` and fix real failures with new commits. Then stop. The user approves and merges.
