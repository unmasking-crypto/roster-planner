# Engineering conventions

How the Roster Planner is built. Big trade-offs live in [ADRs](adr/README.md); everything here can change with a normal PR.

## Stack
| Choice | Why |
|---|---|
| Next.js App Router, TypeScript strict, Node 24 | Server components render the roster without a client API layer |
| Prisma + SQLite file | Zero setup, typed queries, runs in CI |
| Zod | One schema per trust boundary; types come from `z.infer` |
| Vitest + fast-check | Fast unit tests; property tests for the roster rules |
| ESLint + `eslint-plugin-boundaries` | Enforces layers ([ADR 0001](adr/0001-layered-architecture.md)) |
| `@changesets/cli` | Each PR carries a summary of its change; CI fails a PR without one. Nothing is published |

Add a dependency only when it removes more code than it adds.

## Structure
`app → application → domain`, `infrastructure → application, domain`, `app → ui, infrastructure` (app is the composition root). See [ADR 0001](adr/0001-layered-architecture.md).
- `domain`: pure functions and types. No I/O, no framework.
- `application`: use cases that depend on port interfaces, not on Prisma.
- `infrastructure`: implements ports (Prisma, rate limiter, logger).
- `app`: Next routes. Parse with Zod → call a use case → render. No business logic.
- `ui`: shared components. Imports nothing from other layers.

## UI
- Own primitives in `src/ui`, exported from `src/ui/index.ts` and imported as `@ui/...`. The folder is package-shaped, so it can move to `packages/ui` with an alias change.
- Design tokens are CSS variables owned by `src/ui`, applied with a theme class on `<body>`. **No globals.css.**
- Every component and page has a sibling `*.module.css`. No hard-coded colours or sizes that a token already names.
- Configure components with props and variants, not one-off classes.
- Server components by default; `"use client"` only for interaction.
- Accessible by default: labelled controls, visible focus, status never shown by colour alone.

## Validation and errors
- Validate env vars, route params and seed data with Zod at the edge. Trust the types inside.
- **Schemas live with their owner:** entity schemas in `src/domain` (types come from `z.infer`), the env schema in `src/infrastructure/env.ts`, request input schemas next to their route in `src/app`. No shared `schemas/` folder.
- **Enforced by lint:** `process.env` is banned everywhere except `src/infrastructure/env.ts`, which parses it once. Request input (`searchParams`, `params`, request bodies) is read only in `src/app`.
- **Database rows are a boundary too:** the Prisma repository parses what it loads with `RosterInputSchema`; on failure it logs the failing paths (never values) and throws `InvalidRosterDataError`, so the page shows the safe error state instead of a roster built from bad data.
- Every schema has a test showing it rejects bad input.
- Responses and logs never contain stack traces, SQL or file paths. Logs are one JSON object per line.

## Seed data
`npm run seed` generates the week from a small built-in PRNG with a fixed seed, so the same seed always gives the same data and roster. Rows are validated with the domain schemas before insert. A test asserts that the seeded week has at least one unfilled shift, so the guarded failure always shows in the demo.

## Testing
- Tests sit next to the code (`*.test.ts`). ≥70% coverage on new code.
- Every roster rule gets example tests plus property tests. Invariants:
  - **Validity:** every assignment passes all four rules.
  - **Completeness:** every shift is either assigned or unfilled, never both, never missing.
  - **Honest reasons:** an unfilled shift really has no eligible staff at the moment it is considered.
  - **Determinism:** the same input gives the same roster.
- Shared fast-check generators live in `src/test/arbitraries.ts`.

## Git
- Conventional Commits, small steps. `.githooks/pre-commit` runs `npm run verify` on every commit (installed by `npm install` via the `prepare` script); CI runs it again.
- Core scaffold on `main`. Features: branch → PR via the `create-pr` skill (with a changeset, bump from commit type) → user approves. The agent never merges.
