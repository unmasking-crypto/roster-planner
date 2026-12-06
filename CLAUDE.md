# Roster Planner

Next.js app that builds a weekly roster from seeded fake staff, availability and shifts.
Shifts that cannot be filled are listed with a reason, never guessed. Local only, no paid keys, no real data.

## Commands
| Command | Does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run verify` | Lint + typecheck + tests. **Must pass before every commit** |
| `npm test` | Vitest (unit + property tests, coverage) |
| `npm run lint` | ESLint, including layer boundary rules |
| `npm run seed` | Reset the SQLite DB and load the deterministic seed |

## Folder map
```
src/ui/              component library (future packages/ui), imports nothing below
src/domain/          pure roster rules + scheduler, no React/Prisma/Next
src/application/     use cases, wire domain to ports
src/infrastructure/  Prisma repos, rate limiter, logger
src/app/             Next routes/pages, thin: zod parse → use case → render
prisma/              schema + seed
docs/                engineering.md, adr/
.claude/skills/      ui-ux-pro-max (UI work), create-pr (opening PRs)
```

## Rules for every session
1. **Ask before deciding.** Architecture, rules or trade-offs: give 2-3 options with a recommendation and wait. Then write an ADR (`docs/adr/`) before coding it.
2. **Read the Next docs first** in `node_modules/next/dist/docs/` before using any Next API.
3. **Tests with every change.** Property-based tests for roster rules. ≥70% coverage on new code.
4. **Commit after each passing step.** Small Conventional Commits; `npm run verify` green first.
5. **Core on `main`, features by PR.** After the scaffold, every feature goes on a branch with a PR opened via the `create-pr` skill (includes a changeset). The user approves; never merge.
6. **Zod at every trust boundary** (route params, form/API input, env, seed data).
7. **Safe failure.** No stack traces, SQL or file paths in responses or logs.
8. **Respect layer boundaries.** Lint enforces them; don't disable a rule to get green.
9. After each step say what changed, what you verified and what you did not.

## Deeper docs (load only when needed)
- Conventions: [docs/engineering.md](docs/engineering.md)
- Decisions: [docs/adr/README.md](docs/adr/README.md)
- UI work: `.claude/skills/ui-ux-pro-max/SKILL.md`
