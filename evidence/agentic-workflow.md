# Agentic workflow

## Tools
- **Claude Code** (Claude Opus 5.5) as the primary implementer, in the terminal.
- **Sub-agents** (Claude Code forks) for parallel feature work: the roster domain PR (#4) and the UI redesign (#9), each with a written brief and hard rules.
- **Skills:** `create-pr` (repo, `.claude/skills/`), writes the changeset and the structured PR body; **UI Pro Max** (installed at user level) generated the design system (dark ops-dashboard palette, layout pattern, a11y checklist).
- **Ponytail** (Claude Code plugin, user level): kept the agent on the smallest complete change (reuse before writing, no speculative abstractions, a test for every non-trivial branch). Chosen to save tokens and review time in a 3-hour box: less generated code meant less code for me to read and verify.
- **Guardrails in the repo:** `CLAUDE.md` (rules + "read X when doing Y"), `.claude/settings.json` (only project commands allowed), ESLint boundaries, the verify git hook, CI.

## Time spent
About 1h40m of build (first commit 17:19, last feature commit 18:59, 6 Dec 2026), plus packaging. Tool: Claude Code with Claude Opus 5.5.

## How the work was decomposed
1. **Agent files first:** CLAUDE.md, AGENTS.md, engineering conventions, ADR template, scoped permissions.
2. **Interview:** for each open decision the agent offered 2-3 options with a recommendation and I chose; each became an ADR at that moment.
3. **Foundation on `main`** in small verified commits: scaffold → tests → lint boundaries → Zod env → Prisma → CI/CodeQL/Dependabot → changesets.
4. **Features by PR** that I review and approve: domain + seed (#4), platform (#5), roster page (#6), then git hook (#7), DB validation (#8), UI (#9), unfilled explanations.

## Representative steering instructions (paraphrased)
| Instruction to the agent | Effect |
|---|---|
| "Propose 2-3 options with a recommendation for every architecture decision and wait for my choice; features go through pull requests I approve." | Every design choice was made by me and recorded as an ADR at the time; all feature work landed through reviewed PRs. |
| "Only record system-level decisions as ADRs; conventions belong in the engineering guide." | ADRs reduced from 9 to 5; library choices and conventions moved to `docs/engineering.md`. |
| "Keep the docs lean; operational bookkeeping belongs in commit messages." | Rationale for one-off fixes (e.g. the dependency override) lives in the commit history, not in the guides. |
| "Do not open a pull request without my explicit approval." | Set mid-build; from then on, every PR was opened only after sign-off. |
| "The unfilled-shift reasons must be actionable for a roster manager, not aggregate counts." | Reasons became per-person blockers (availability, rest clash with the named shift, hours used vs cap) plus a coverage-by-role view. |

## Where I intervened
- **Documentation structure:** redirected the agent from a structure modelled on another project to one fitted to this brief (README, engineering guide, five ADRs, evidence pack).
- **Enforcement point:** replaced an agent-only commit hook with a git pre-commit hook, so `npm run verify` guards every committer.
- **Validation scope:** extended Zod validation to the database boundary, so stored rows are checked before scheduling.
- **Product quality:** rejected the first UI as not actionable and set the bar for per-person explanations and role coverage.
- **Agent autonomy:** reviewed and called out a decision a sub-agent made without asking (narrowing a lint rule's scope in #4).

## How output was reviewed and verified
- Every commit passes `npm run verify` (lint incl. layer rules, typecheck, tests with a 70% coverage gate); enforced by hook and CI.
- Property-based tests encode the roster invariants, so generated logic is checked across random weeks, not just examples.
- The agent read the **installed** Next.js and Prisma docs before using APIs (caught `retry` vs `reset` in error boundaries, `connection()` for dynamic routes, Prisma 7 adapter setup).
- Manual runs against `next start`: health 200/503, 4th request → 429 `Retry-After: 60`, rendered roster text checked.
- Supply-chain findings were reasoned through, not forced: `@types/node` aligned to Node 24 instead of `--force`; a high-severity `effect` advisory fixed by override instead of downgrading Prisma.
- Auto-mode safety checks blocked a direct push to `main` and running downloaded scripts; the agent switched to PRs and asked me instead.
