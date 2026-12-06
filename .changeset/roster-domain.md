---
"roster-planner": minor
---

Build a weekly roster from seeded fake data: Zod-validated roles, staff, availability and shifts; four hard rules with reason codes; a greedy most-constrained-first scheduler that reports unfillable shifts with per-reason counts instead of guessing; a Prisma repository and `npm run seed` for a deterministic demo week.
