import { describe, expect, it } from "vitest";
import type { RosterResult } from "./generate-roster";
import { roleCoverage } from "./role-coverage";

describe("roleCoverage", () => {
  it("counts shifts, filled shifts and role holders per role", () => {
    const roster: RosterResult = {
      roles: [{ id: "nurse", name: "Nurse" }, { id: "cook", name: "Cook" }],
      staff: [{ id: "p1", name: "Alex", roleIds: ["nurse"], maxWeeklyMinutes: 600, availability: [] }],
      shifts: [
        { id: "s1", roleId: "nurse", startMinute: 0, endMinute: 60 },
        { id: "s2", roleId: "nurse", startMinute: 100, endMinute: 160 },
        { id: "s3", roleId: "cook", startMinute: 0, endMinute: 60 },
      ],
      assignments: [{ shiftId: "s1", staffId: "p1" }],
      unfilled: [],
    };
    expect(roleCoverage(roster)).toEqual([
      { roleId: "nurse", name: "Nurse", shifts: 2, filled: 1, staff: 1 },
      { roleId: "cook", name: "Cook", shifts: 1, filled: 0, staff: 0 },
    ]);
  });
});
