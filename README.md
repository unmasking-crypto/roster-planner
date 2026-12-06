# Roster Planner

Builds a weekly staff roster from seeded fake data. Every shift is either assigned to someone who meets all the rules, or listed as **unfilled with a reason**. The app never guesses.

Runs locally. No paid keys, no real data.

## Prerequisites
Node.js 24 (`.nvmrc`) and npm. Nothing else: SQLite is a local file, there are no API keys or credentials.

## Run it
```bash
nvm use            # Node 24
npm ci             # installs deps, generates the Prisma client, installs the verify git hook
cp .env.example .env
npm run seed       # migrate + deterministic fake week
npm run dev        # http://localhost:3000   (health: /api/health)
npm run verify     # lint + typecheck + tests (the same checks CI runs)
```

## Example
Seeded week: 3 roles, 8 staff, 28 shifts. The page shows:
- **Shifts 28 · Filled 17 (61%) · Unfilled 11 · Staff 8**
- Unfilled, with who could have taken it and why not:
  `Sat 15:00–23:00 · Nurse · Finley: not available then · Jordan: working Sat 07:00–15:00, needs 10h rest`
- Coverage by role: `Nurse · 2 staff · 14 shifts · 7 filled · 7 short`, so the gap is a staffing problem, not a scheduling bug.

`GET /api/health` → `{"status":"ok","database":"ok"}`; too many requests → `429` with `Retry-After`.

## Roster rules
A staff member can take a shift only if **all** of these hold. Each rule that fails gives a reason code.

| Rule | Reason code |
|---|---|
| Their availability covers the whole shift | `NOT_AVAILABLE` |
| They hold the shift's required role | `MISSING_ROLE` |
| At least 10h rest since their previous shift and before their next one (so no overlaps) | `INSUFFICIENT_REST` |
| Their total weekly hours stay within their contracted maximum | `WEEKLY_HOURS_EXCEEDED` |

If nobody qualifies, the shift is reported as unfilled, with how many staff failed each rule.
How shifts are assigned: [ADR 0002](docs/adr/0002-greedy-scheduler.md).

## Scope
**In:** one week, seeded staff, roles, availability and shifts; generate and view the roster; unfilled shifts with reasons; health endpoint; rate limiting; safe error pages.

**Out (deliberately):** authentication, editing staff or shifts in the UI, multiple weeks, staff preferences and fairness scoring, deployment (local + CI only).

## Repository layout
`src/` holds the app in layers (`domain`, `application`, `infrastructure`, `ui`, `app`). Tests sit next to the code (`*.test.ts`) rather than in `tests/`; sample data is generated deterministically by `src/infrastructure/seed/` (`npm run seed`) rather than stored in `sample-data/`.

## Known limitations
- One fixed week; times are minutes from Monday (no dates/timezones).
- Greedy scheduler: valid and explainable, but can leave a shift unfilled that a full search could fill.
- Rate-limit state is per process and resets on restart.
- Read-only: data changes only through the seed.
- Dark theme only; no browser end-to-end tests.

## Docs
| Read | For |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Agent rules and commands |
| [docs/engineering.md](docs/engineering.md) | Stack, structure, conventions, testing |
| [docs/adr/](docs/adr/README.md) | The big design decisions and their trade-offs |
| [evidence/](evidence/) | Evidence pack: [intent](evidence/intent.md), [design](evidence/design.md), [agentic workflow](evidence/agentic-workflow.md), [verify](evidence/verify.md), [operate / runbook](evidence/operate.md), [decisions](evidence/decisions.md) |
