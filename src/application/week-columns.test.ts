import { describe, expect, it } from "vitest";
import { roster } from "@/test/roster-fixture";
import { weekColumns } from "./week-columns";

describe("weekColumns", () => {
  it("returns Mon–Sun columns, blocks ordered by start, overnight under its start day", () => {
    const cols = weekColumns(roster);
    expect(cols.map((c) => c.day)).toEqual(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
    expect(cols[0].blocks.map((b) => b.shiftId)).toEqual(["early", "late"]);
    expect(cols[1].blocks).toEqual([
      { shiftId: "tue", roleName: "Cook", startMinute: 2040, endMinute: 2520, staffName: "Bo" },
    ]);
    expect(cols[6].blocks[0].staffName).toBeUndefined();
  });

  it("places every shift exactly once", () => {
    expect(weekColumns(roster).flatMap((c) => c.blocks).length).toBe(roster.shifts.length);
  });
});

