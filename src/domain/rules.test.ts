import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { intervalArb, shiftArb, staffArb } from "@/test/arbitraries";
import { MIN_REST_MINUTES, hasRest, isAvailable, violations, withinWeeklyHours } from "./rules";
import type { Shift, Staff } from "./schemas";

const nurse: Staff = {
  id: "p1",
  name: "Alex",
  roleIds: ["nurse"],
  maxWeeklyMinutes: 960,
  availability: [{ startMinute: 0, endMinute: 1440 }],
};
const shift = (id: string, startMinute: number, endMinute: number, roleId = "nurse"): Shift => ({
  id,
  roleId,
  startMinute,
  endMinute,
});

describe("roster rules: examples", () => {
  it("is eligible when every rule passes", () => {
    expect(violations(nurse, shift("a", 540, 1020), [])).toEqual([]);
  });

  it("NOT_AVAILABLE when the shift runs past availability", () => {
    expect(violations(nurse, shift("a", 1200, 1500), [])).toEqual(["NOT_AVAILABLE"]);
  });

  it("joins adjacent availability windows, e.g. across midnight", () => {
    const split = { ...nurse, availability: [{ startMinute: 1080, endMinute: 1440 }, { startMinute: 1440, endMinute: 1800 }] };
    expect(isAvailable(split, shift("a", 1320, 1740))).toBe(true);
  });

  it("MISSING_ROLE when the staff member lacks the role", () => {
    expect(violations(nurse, shift("a", 540, 1020, "cook"), [])).toEqual(["MISSING_ROLE"]);
  });

  it("allows exactly 10h rest and rejects one minute less", () => {
    const earlier = shift("e", 0, 480);
    expect(hasRest([earlier], shift("a", 480 + MIN_REST_MINUTES, 1200))).toBe(true);
    expect(hasRest([earlier], shift("a", 480 + MIN_REST_MINUTES - 1, 1200))).toBe(false);
  });

  it("allows exactly the weekly cap and rejects one minute over", () => {
    const assigned = [shift("e", 0, 480)];
    expect(withinWeeklyHours(nurse, assigned, shift("a", 1080, 1560))).toBe(true);
    expect(withinWeeklyHours(nurse, assigned, shift("a", 1080, 1561))).toBe(false);
  });

  it("reports every failing rule, not just the first", () => {
    const tired = { ...nurse, maxWeeklyMinutes: 60, availability: [] };
    expect(violations(tired, shift("a", 100, 400, "cook"), [shift("e", 0, 90)])).toEqual([
      "NOT_AVAILABLE",
      "MISSING_ROLE",
      "INSUFFICIENT_REST",
      "WEEKLY_HOURS_EXCEEDED",
    ]);
  });
});

describe("roster rules: properties", () => {
  it("overlapping shifts never have enough rest", () => {
    fc.assert(
      fc.property(intervalArb, intervalArb, (a, b) => {
        const overlap = a.startMinute < b.endMinute && b.startMinute < a.endMinute;
        fc.pre(overlap);
        expect(hasRest([a], b)).toBe(false);
      }),
    );
  });

  it("rest is symmetric", () => {
    fc.assert(fc.property(intervalArb, intervalArb, (a, b) => hasRest([a], b) === hasRest([b], a)));
  });

  it("a window containing the shift makes the staff member available", () => {
    fc.assert(
      fc.property(staffArb("p"), shiftArb("s"), (staff, s) => {
        const covered = { ...staff, availability: [...staff.availability, { startMinute: s.startMinute, endMinute: s.endMinute }] };
        expect(isAvailable(covered, s)).toBe(true);
      }),
    );
  });

  it("assigning more shifts never makes a staff member eligible again", () => {
    fc.assert(
      fc.property(staffArb("p"), shiftArb("s"), fc.array(intervalArb, { maxLength: 4 }), intervalArb, (staff, s, assigned, extra) => {
        const before = violations(staff, s, assigned);
        const after = violations(staff, s, [...assigned, extra]);
        expect(after).toEqual(expect.arrayContaining(before));
      }),
    );
  });
});
