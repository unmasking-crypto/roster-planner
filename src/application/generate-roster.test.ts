import { describe, expect, it } from "vitest";
import type { RosterInput } from "@/domain/schemas";
import { generateRoster, type RosterRepository } from "./generate-roster";

const week: RosterInput = {
  roles: [{ id: "nurse", name: "Nurse" }],
  staff: [{ id: "p1", name: "Alex", roleIds: ["nurse"], maxWeeklyMinutes: 480, availability: [{ startMinute: 0, endMinute: 1440 }] }],
  shifts: [
    { id: "s1", roleId: "nurse", startMinute: 480, endMinute: 960 },
    { id: "s2", roleId: "nurse", startMinute: 2400, endMinute: 2880 },
  ],
};

const fakeRepo = (data: RosterInput): RosterRepository => ({ loadWeek: async () => data });

describe("generateRoster", () => {
  it("returns the week with its roster", async () => {
    const result = await generateRoster(fakeRepo(week));
    expect(result.staff).toEqual(week.staff);
    expect(result.assignments).toEqual([{ shiftId: "s1", staffId: "p1" }]);
    expect(result.unfilled.map((u) => u.shiftId)).toEqual(["s2"]);
  });

  it("propagates repository failures instead of returning a partial roster", async () => {
    const broken: RosterRepository = { loadWeek: async () => Promise.reject(new Error("db down")) };
    await expect(generateRoster(broken)).rejects.toThrow("db down");
  });
});
