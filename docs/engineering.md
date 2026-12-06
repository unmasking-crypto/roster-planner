# Engineering conventions

Agreed with the user. Changing one of these needs an ADR.

## Stack
Next.js App Router, TypeScript strict, Prisma + SQLite, Zod, Vitest + fast-check, ESLint.

## Architecture: layers
`app → application → domain`, `infrastructure → domain`, `app → ui`.
- `domain`: pure functions and types. No I/O, no framework imports.
- `application`: use cases. Depends on port interfaces, not on Prisma.
- `infrastructure`: implements ports (Prisma, rate limit, logging).
- `app`: Next routes. Validate with Zod, call a use case, render. No business logic.
- `ui`: shared components. Imports nothing from other layers.

Enforced by `eslint-plugin-boundaries`, not just documented.

## UI
- Own primitives in `src/ui` (Button, Card, Table, Badge, Field, Alert), exported from `src/ui/index.ts`, imported as `@ui/...`.
- `src/ui` is package-shaped so it can move to `packages/ui` later with only an alias change.
- Styling: a co-located `*.module.css` per component and per page. **No globals.css.**
- Colours, spacing and type come only from CSS variables (tokens) owned by `src/ui`. No hard-coded values.
- Configurable through props and variants, not one-off classes.
- Server components by default; `"use client"` only where interaction needs it.

## Validation
Zod schemas sit next to the layer that owns the boundary. Infer types from schemas (`z.infer`) rather than duplicating them.

## Testing
- Vitest. Property-based tests (fast-check) for every roster rule, plus example tests.
- ≥70% coverage on new code. Tests live next to the code (`*.test.ts`).

## Git
- Conventional Commits, small steps, `npm run verify` before each commit.
- Core scaffold on `main`. Features go on branch → PR (via `create-pr`) → user approval. Never merge as the agent.
- Every PR has a changeset (`@changesets/cli`), and CI checks it.
