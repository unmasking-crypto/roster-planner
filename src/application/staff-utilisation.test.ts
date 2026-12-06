import { describe, expect, it } from "vitest";
import { roster } from "@/test/roster-fixture";
import { staffUtilisation } from "./staff-utilisation";

describe("staffUtilisation", () => {
  it("sums assigned minutes and shifts against each cap", () => {
    expect(staffUtilisation(roster)).toEqual([
      { staffId: "p1", name: "Alex", roles: ["Nurse"], assignedMinutes: 480, maxMinutes: 1200, shifts: 1 },
      { staffId: "p2", name: "Bo", roles: ["Cook", "Nurse"], assignedMinutes: 480, maxMinutes: 600, shifts: 1 },
    ]);
  });
});

