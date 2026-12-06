# 0001. Layered architecture enforced by lint

- **Status:** Accepted
- **Date:** 2026-12-06
- **Decided by:** user

## Context
The code must stay ordered and expandable, and the structure has to be enforced rather than just documented.

## Decision
Layers in `src/`: `domain` (pure), `application` (use cases plus port interfaces), `infrastructure` (Prisma, limiter, logger), `ui` (components), `app` (Next routes).
Allowed imports: `app → application, ui`; `application → domain`; `infrastructure → domain, application ports`; `domain → nothing`; `ui → nothing`.
Enforced with `eslint-plugin-boundaries` in `npm run lint` and CI.

## Consequences
The roster rules can be tested without a DB or Next. Adding a layer or crossing one needs a lint change, which is visible in review. There are more folders than a single workflow strictly needs.

## Alternatives considered
- **Feature folders + boundaries**: groups by feature, but with only one feature the grouping adds nothing.
- **Flat Next default**: fastest, but there's nothing to enforce.

## Amendment (2026-12-06, decided by user)
The original rules left no layer able to wire infrastructure into use cases. **`app` is the composition root:** it may also import `infrastructure`, and type-only imports from `domain`. `application` still depends only on `domain` and its own ports.
Enforced in `eslint.config.mjs` and proven by `src/test/architecture.test.ts`.
