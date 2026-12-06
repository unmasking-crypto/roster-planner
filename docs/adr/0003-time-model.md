# 0003. Time as integer minutes from week start

- **Status:** Accepted
- **Date:** 2026-12-06
- **Decided by:** user

## Context
The rules (rest, hours, availability coverage) need simple, exact time arithmetic.

## Decision
Every time is an integer number of minutes since Monday 00:00 of the single planning week (0-10080). Intervals are half-open `[start, end)`, and `end > start` is enforced by Zod. Overnight shifts just cross the day boundary. The UI formats as `Mon 09:00`.

## Consequences
No timezones, DST or date library. Arithmetic is easy to property-test. Supports only one week. Shifts that wrap past Sunday into the next week aren't supported. Real dates would need a new ADR.

## Alternatives considered
- **ISO datetimes in one fixed TZ**: realistic, but brings DST and a date library into scope.
