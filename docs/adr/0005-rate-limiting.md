# 0005. In-memory fixed-window rate limiting in the proxy

- **Status:** Accepted
- **Date:** 2026-12-06
- **Decided by:** user

## Context
Web and API entry points must return 429 with Retry-After when abused.

## Decision
A fixed window per client IP, checked in Next's proxy/middleware for every page and API route. State is a Map in process memory. Limits come from `RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MS`, validated with Zod. Over the limit: 429 with `Retry-After` in seconds.

## Consequences
No dependencies, and every route is covered automatically. State resets on restart and isn't shared across instances. Fine for a local app; upgrade to Redis or similar before running more than one instance. A burst is possible at window edges. Behind a proxy, the IP header must be trusted.

## Alternatives considered
- **Token bucket in SQLite**: survives restarts, but adds a DB write on every request.
- **Per-route wrapper**: easy to forget on new routes.
