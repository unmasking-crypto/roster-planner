# Architecture Decision Records

**Rule:** write an ADR whenever we make a decision that would be costly to reverse, or that the user would be asked to defend.

- Write it **when the decision is made**, before the code, not at the end.
- Record the options offered and which one the user chose.
- Copy `0000-template.md` to `NNNN-short-title.md` (next number, kebab-case).
- Never edit an accepted ADR's decision. Supersede it with a new ADR and update the old one's Status.

Not ADRs: library picks, conventions, process and product rules. Those go in [engineering.md](../engineering.md) or the [README](../../README.md).
