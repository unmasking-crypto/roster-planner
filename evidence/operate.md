# Operate (runbook)

## Run
```bash
nvm use                 # Node 24 (.nvmrc)
npm ci                  # also generates the Prisma client and installs the verify git hook
cp .env.example .env    # no secrets needed
npm run seed            # migrate + deterministic fake week (safe to re-run)
npm run dev             # http://localhost:3000   (production: npm run build && npm start)
```

## Status and logs
- `GET /api/health` → `200 {"status":"ok","database":"ok"}` or `503 {"status":"error","database":"unavailable"}` (`Cache-Control: no-store`).
- Logs: one JSON object per line on stdout/stderr, primitive fields only. Events: `rate_limited` (path), `health_check_failed` (error name), `roster_data_invalid` (field paths).

## Configuration and secrets
All config via env, parsed once by Zod in `src/infrastructure/env.ts`; the app refuses to start a request path with invalid config and names the bad key, never its value.
| Var | Default | Notes |
|---|---|---|
| `DATABASE_URL` | – (required, `file:` URL) | SQLite file |
| `RATE_LIMIT_MAX` | 60 | requests per client per window |
| `RATE_LIMIT_WINDOW_MS` | 60000 | window length |
No secrets exist in this slice. In cloud, values come from the platform's secret store, still parsed by `env.ts`.

## Failure modes
| Failure | Detection | User sees | HTTP | Log |
|---|---|---|---|---|
| Shift nobody can legally take | Scheduler | Listed as unfilled with each candidate's blocker | 200 | – |
| Stored data breaks the schema | Repository Zod parse | Safe error page, roster withheld | 500 | `roster_data_invalid` |
| DB missing/unreachable | Health ping / page load | Health 503; safe error page with retry | 503 / 500 | `health_check_failed` |
| Invalid env config | `env.ts` on first use | Safe error page | 500 | names the key |
| Too many requests | Proxy | `{"error":"Too many requests"}` + `Retry-After` | 429 | `rate_limited` |
| Unknown route | Next | Not-found page | 404 | – |

## Recover / rollback / degrade
- **Bad data:** fix rows or `npm run seed` to restore the known-good week; the app never schedules from invalid data.
- **Bad release:** redeploy the previous image (stateless app; DB untouched since runtime is read-only).
- **Limiter too strict:** raise `RATE_LIMIT_MAX` and restart; state is in memory and resets on restart.

## Local → cloud path
1. PR: CI runs verify, build, audit, CodeQL, changeset check; human approval.
2. Merge to `main`: build a container image once, tag with the version from changesets, scan it.
3. Promote the same image dev → test → prod, with migrations run as a gated job (`prisma migrate deploy`).
4. Swap SQLite for managed Postgres (adapter + `DATABASE_URL`), the limiter store for Redis, ship JSON logs to the central platform, alert on health 503 and `roster_data_invalid`.
