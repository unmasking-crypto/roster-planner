# Design

## Architecture
Layered, enforced by ESLint (`eslint-plugin-boundaries`, default-disallow) and proven by `src/test/architecture.test.ts` ([ADR 0001](../docs/adr/0001-layered-architecture.md)).

```
src/app            Next routes + proxy (composition root: wires infrastructure into use cases)
  └─► src/application   use cases: generateRoster, roleCoverage (depend on a RosterRepository port)
        └─► src/domain   pure: Zod schemas, 4 rules, greedy scheduler. No I/O, no framework
src/infrastructure  Prisma repository, SQLite client, env, logger, rate limiter, health, seed
src/ui              design tokens + primitives (Badge, Card, StatTile, DataTable, PageHeader); imports nothing
```

## Data flow (core workflow)
1. Request → `src/proxy.ts` rate limit (429 + `Retry-After` when over budget).
2. `app/page.tsx` (server component, inside `<Suspense>`, `connection()` so it's per request: [ADR 0004](../docs/adr/0004-read-only-compute-on-request.md)).
3. `generateRoster(prismaRosterRepository(getPrisma()))` → repository loads rows and **parses them with the domain Zod schema**; bad data → `InvalidRosterDataError` → safe error page.
4. `buildRoster` (greedy, most-constrained-first, [ADR 0002](../docs/adr/0002-greedy-scheduler.md)) → assignments + unfilled shifts with per-candidate blockers.
5. Page renders KPIs, unfilled shifts (who could have taken each, and why not), coverage by role, assigned shifts.

## Trust boundaries (Zod at each)
Env vars (`env.ts`, lint bans `process.env` elsewhere) · DB rows (repository) · seed data (generator output) · request input read only in `app` (lint bans `next/server|headers` elsewhere).

## Security & privacy
Synthetic data only. Read-only runtime: no mutation endpoints, so no CSRF surface. Errors never render `error.message`; logs take primitive fields only (no stacks/SQL/paths by type). Rate limiting on every route. CI: CodeQL (security-extended), `npm audit` at high, registry signatures, Dependabot.

## Technology choices
Next.js 16 App Router (server rendering, no client API layer) · TypeScript strict · Prisma 7.10.1 + SQLite via better-sqlite3 (zero setup) · Zod · Vitest + fast-check · changesets. Full table: [docs/engineering.md](../docs/engineering.md).

## Likely production / cloud shape
Container image (`next build` output) on a managed container platform (e.g. Azure Container Apps / AWS ECS) behind the enterprise gateway/WAF; SQLite → managed Postgres (Prisma adapter swap, same schema); rate-limit state → Redis (ADR 0005); logs → stdout JSON → central log platform; secrets from the platform vault, still parsed by `env.ts`.
