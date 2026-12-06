# 0002. Greedy most-constrained-first scheduler

- **Status:** Accepted
- **Date:** 2026-12-06
- **Decided by:** user

## Context
The scheduler must be deterministic, explainable and testable within the timebox.

## Decision
Order shifts by fewest eligible staff (ties: start time, then id). Assign each to the eligible staff member with the fewest hours so far (ties: id). If no one is eligible, report the shift as unfilled with its reasons. Same input always gives the same output.

## Consequences
O(shifts × staff) and easy to explain. It can leave a shift unfilled where a search would have found a full assignment. That's a known gap, and the property tests assert validity, not optimality.

## Alternatives considered
- **Backtracking**: complete, but exponential worst case and harder to explain.
- **ILP solver**: optimal, but adds a dependency and is a black box.
