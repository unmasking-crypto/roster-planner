import { describe, expect, it } from "vitest";
import { buildRoster } from "@/domain/scheduler";
import { RosterInputSchema } from "@/domain/schemas";
import { DEFAULT_SEED, generateWeek } from "./generate-week";

describe("generateWeek", () => {
  it("is deterministic for a seed", () => {
    expect(generateWeek(DEFAULT_SEED)).toEqual(generateWeek(DEFAULT_SEED));
    expect(generateWeek(1)).not.toEqual(generateWeek(2));
  });

  it("produces a valid week", () => {
    expect(() => RosterInputSchema.parse(generateWeek())).not.toThrow();
  });

  it("seeded week shows both assignments and at least one guarded unfilled shift", () => {
    const week = generateWeek();
    const roster = buildRoster(week.staff, week.shifts);
    expect(roster.assignments.length).toBeGreaterThan(0);
    expect(roster.unfilled.length).toBeGreaterThan(0);
  });
});
