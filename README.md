# Roster Planner

Builds a weekly staff roster from seeded fake data. Every shift is either assigned to someone who meets all the rules, or listed as **unfilled with a reason**. The app never guesses.

Runs locally. No paid keys, no real data.

## Run it
```bash
nvm use            # Node 24
npm ci
cp .env.example .env
npm run seed       # deterministic fake week
npm run dev        # http://localhost:3000
npm run verify     # lint + typecheck + tests
```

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

## Docs
| Read | For |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Agent rules and commands |
| [docs/engineering.md](docs/engineering.md) | Stack, structure, conventions, testing |
| [docs/adr/](docs/adr/README.md) | The big design decisions and their trade-offs |
| `evidence/` | Evidence pack (written at the end) |
