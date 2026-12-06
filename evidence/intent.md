# Intent

## Problem
A team lead has to roster a week of shifts against availability, roles, rest and hours rules. Doing it by hand produces illegal rosters (too little rest, over-hours) or silently leaves gaps. They need a roster that is **valid by construction**, and when a shift can't be filled, a plain reason they can act on.

## Users
- **Roster manager** (primary): views the week, sees which shifts are unfilled and why, decides what to change (hire, adjust availability).
- **Assessor / engineer**: runs it locally from a clean checkout.

## Assumptions
- One planning week; times are minutes from Monday 00:00 (no timezones/DST, [ADR 0003](../docs/adr/0003-time-model.md)).
- Fake, generated data only. No real staff data, no credentials, no paid services.
- Hard rules only: availability, role, ≥10h rest, weekly hour cap. No preferences or fairness scoring.

## Out of scope
Authentication, editing staff/shifts in the UI, multiple weeks, preferences and fairness, deployment (local + CI only).

## Success criteria (each has an automated check)
| ID | Criterion | Proven by |
|---|---|---|
| AC-1 | Every assignment satisfies all four rules | `src/domain/scheduler.test.ts` › validity (property) |
| AC-2 | Every shift is either assigned or unfilled, exactly once | › completeness (property) |
| AC-3 | An unfilled shift really had no eligible staff (no guessing) | › honest reasons (property) |
| AC-4 | Unfilled shifts name each role holder and what blocked them | › candidates (property) + example |
| AC-5 | Same data → same roster | › determinism (property); seed test |
| AC-6 | Invalid input is rejected (schemas, env, DB rows) | `schemas.test.ts`, `env.test.ts`, `prisma-roster-repository.test.ts` |
| AC-7 | Abuse gets `429` + `Retry-After` | `rate-limit.test.ts`, `proxy.test.ts` |
| AC-8 | Health reports DB state; errors never leak stack/SQL/paths | `health.test.ts`, `route.test.ts`, safe `error.tsx` |
| AC-9 | Layer boundaries hold | `src/test/architecture.test.ts` |
