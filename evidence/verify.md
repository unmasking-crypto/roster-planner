# Verify

## One command
```bash
npm run verify   # ESLint (incl. layer + Zod choke-point rules) → next typegen + tsc → vitest with coverage (≥70% gate)
```
Runs automatically on every commit (`.githooks/pre-commit`) and in CI.

## What is checked
| Check | Where | Local | PR / pipeline |
|---|---|---|---|
| Lint, layer boundaries, `process.env` / request-API bans | `eslint.config.mjs`, `src/test/architecture.test.ts` | ✓ | ✓ |
| Typecheck (strict) | `tsc` after `next typegen` | ✓ | ✓ |
| Unit + property tests (roster invariants, rules, schemas, limiter) | `src/**/*.test.ts` | ✓ | ✓ |
| Integration: Prisma repo on a migrated temp SQLite DB | `prisma-roster-repository.test.ts` | ✓ | ✓ |
| Route tests: health 200/503, proxy 429 | `route.test.ts`, `proxy.test.ts` | ✓ | ✓ |
| Migrations apply, production build | `prisma migrate deploy`, `next build` | manual | ✓ |
| `npm audit --audit-level=high`, `npm audit signatures` | CI `audit` job | manual | ✓ |
| CodeQL security-extended | `codeql.yml` | – | ✓ |
| Changeset present | CI `changeset` job | – | ✓ (PRs) |

## Results (latest)
- 98 tests passing; coverage ~98% lines.
- 24 test files across all layers, including property-based roster invariants (fast-check) and a Prisma integration test on a migrated temp SQLite DB.
- CI green on `main` and merged PRs: verify, audit, changeset, CodeQL.
- Manual: health `200 {"status":"ok"}`; 4th request with `RATE_LIMIT_MAX=3` → `429`, `Retry-After: 60`; page renders KPIs, unfilled shifts with blockers, coverage by role.

## Known gaps
- No browser end-to-end test or screenshot; visual check was manual.
- Contrast and responsive breakpoints reasoned, not measured.
- DB-down path covered by unit tests, not by a real outage.
- Pages/layouts are excluded from coverage (thin; exercised by `next build`).
