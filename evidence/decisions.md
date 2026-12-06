# Decisions

Full records (context, options offered, consequences) are the ADRs; the user chose each option when it came up.

| # | Decision | Trade-off |
|---|---|---|
| [0001](../docs/adr/0001-layered-architecture.md) | Layers enforced by lint; `app` is the composition root (amended) | More folders than one workflow strictly needs; boundaries are provable |
| [0002](../docs/adr/0002-greedy-scheduler.md) | Greedy, most-constrained-first scheduler | Explainable and deterministic, but can miss a solution a search would find |
| [0003](../docs/adr/0003-time-model.md) | Times as integer minutes from week start | No timezone/DST bugs; one week only |
| [0004](../docs/adr/0004-read-only-compute-on-request.md) | Read-only runtime, roster computed per request | No write/CSRF surface; no history of runs |
| [0005](../docs/adr/0005-rate-limiting.md) | In-memory fixed-window rate limit in the proxy | Zero deps; per-instance state, resets on restart |

## Smaller calls (in `docs/engineering.md` / commit messages)
- Prisma pinned to stable 7.10.1 (npm `latest` was an 8.0 RC); `effect` overridden to a patched version (GHSA-7589-6fvf-x4pw).
- Zod also at the DB boundary (stored rows are validated, roster withheld if invalid).
- Verify enforced by a git pre-commit hook (all committers), not an agent-only hook.
- Coverage gate 70%; only React page/layout/error files excluded.

## Intentionally not built
Auth, editing data in the UI, multiple weeks, preferences/fairness, sortable tables, light theme, deployment.
