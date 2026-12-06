import { describe, expect, it } from "vitest";
import { roster } from "@/test/roster-fixture";
import { filterRoster } from "./filter-roster";

describe("filterRoster", () => {
  it("keeps only shifts on the day, with their assignments and unfilled entries", () => {
    const mon = filterRoster(roster, { day: "mon" });
    expect(mon.shifts.map((s) => s.id).sort()).toEqual(["early", "late"]);
    expect(mon.assignments).toEqual([{ shiftId: "early", staffId: "p1" }]);
    expect(mon.unfilled.map((u) => u.shiftId)).toEqual(["late"]);
    expect(mon.staff).toBe(roster.staff);
  });

  it("filters by role and combines with day", () => {
    expect(filterRoster(roster, { roleId: "cook" }).shifts.map((s) => s.id)).toEqual(["tue", "sun"]);
    expect(filterRoster(roster, { day: "sun", roleId: "nurse" }).shifts).toEqual([]);
  });

  it("returns everything with no filter", () => {
    expect(filterRoster(roster, {}).shifts).toHaveLength(4);
  });
});
