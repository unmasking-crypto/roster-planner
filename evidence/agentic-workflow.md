# Agentic workflow

## Tools
- **Claude Code** (Claude Opus 5.5) as the primary implementer, in the terminal.
- **Sub-agents** (Claude Code forks) for parallel feature work: the roster domain PR (#4) and the UI redesign (#9), each with a written brief and hard rules.
- **Skills:** `create-pr` (repo, `.claude/skills/`), writes the changeset and the structured PR body; **UI Pro Max** (installed at user level) generated the design system (dark ops-dashboard palette, layout pattern, a11y checklist).
- **Guardrails in the repo:** `CLAUDE.md` (rules + "read X when doing Y"), `.claude/settings.json` (only project commands allowed), ESLint boundaries, the verify git hook, CI.

## How the work was decomposed
1. **Agent files first:** CLAUDE.md, AGENTS.md, engineering conventions, ADR template, scoped permissions.
2. **Interview:** for each open decision the agent offered 2-3 options with a recommendation and I chose; each became an ADR at that moment.
3. **Foundation on `main`** in small verified commits: scaffold → tests → lint boundaries → Zod env → Prisma → CI/CodeQL/Dependabot → changesets.
4. **Features by PR** that I review and approve: domain + seed (#4), platform (#5), roster page (#6), then git hook (#7), DB validation (#8), UI (#9), unfilled explanations.

## Representative steering
- *"ask ME QUESTIONS WHEN NEEDED to define architecture decisions … new features … will be PR driven approved by me"*
- *"Debate if there's ADRs needed or is this something that should just be in a ENGINEERING … file"* → cut ADRs from 9 to 5; conventions moved to `docs/engineering.md`.
- *"I don't like this inside the docs … this is stupid"* → removed a bookkeeping table; rationale lives in the commit message.
- *"your only allowed to create PR's when I approve"*
- *"wtf is the point of Nurse Not available · 5 Missing role · 6"* → reasons became per-person blockers plus coverage by role.

## Where I intervened
- Rejected a doc structure copied from a reference repo; asked for a plan fitted to this brief.
- Changed the enforcement point: Claude-only hook → git pre-commit hook for every committer.
- Asked for Zod at every boundary, which added validation of database rows.
- Rejected the first UI as unclear; required actionable explanations.
- Flagged agent decisions made without asking (a lint scope narrowed in #4) for review.

## How output was reviewed and verified
- Every commit passes `npm run verify` (lint incl. layer rules, typecheck, tests with a 70% coverage gate); enforced by hook and CI.
- Property-based tests encode the roster invariants, so generated logic is checked across random weeks, not just examples.
- The agent read the **installed** Next.js and Prisma docs before using APIs (caught `retry` vs `reset` in error boundaries, `connection()` for dynamic routes, Prisma 7 adapter setup).
- Manual runs against `next start`: health 200/503, 4th request → 429 `Retry-After: 60`, rendered roster text checked.
- Supply-chain findings were reasoned through, not forced: `@types/node` aligned to Node 24 instead of `--force`; a high-severity `effect` advisory fixed by override instead of downgrading Prisma.
- Auto-mode safety checks blocked a direct push to `main` and running downloaded scripts; the agent switched to PRs and asked me instead.
