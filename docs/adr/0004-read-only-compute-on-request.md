# 0004. Read-only runtime: compute the roster on each request

- **Status:** Accepted
- **Date:** 2026-12-06
- **Decided by:** user

## Context
One workflow: show the week's roster and the unfilled shifts.

## Decision
The roster page is server-rendered. It loads staff and shifts through a repository, runs the pure scheduler and renders the result. Nothing is persisted, and Prisma is read-only at runtime (only the seed writes).

## Consequences
No mutation endpoints, so no CSRF or form-abuse surface, and the output is always consistent with the data. No history of past runs. The scheduler cost is paid on every request (trivial at this size).

## Alternatives considered
- **Generate & persist a RosterRun**: gives history, but adds a write path, an input form and more tests.
