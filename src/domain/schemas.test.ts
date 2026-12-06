import { describe, expect, it } from "vitest";
import { RosterInputSchema, ShiftSchema, StaffSchema, WEEK_MINUTES } from "./schemas";

const shift = { id: "s1", roleId: "nurse", startMinute: 540, endMinute: 1020 };
const staff = {
  id: "a",
  name: "Alex",
  roleIds: ["nurse"],
  maxWeeklyMinutes: 2400,
  availability: [{ startMinute: 0, endMinute: 1440 }],
};

describe("domain schemas", () => {
  it("accepts a valid week", () => {
    expect(RosterInputSchema.parse({ roles: [{ id: "nurse", name: "Nurse" }], staff: [staff], shifts: [shift] }))
      .toBeTruthy();
  });

  it.each([
    ["end before start", { ...shift, endMinute: 500 }],
    ["zero length", { ...shift, endMinute: 540 }],
    ["negative minute", { ...shift, startMinute: -1 }],
    ["past the week", { ...shift, endMinute: WEEK_MINUTES + 1 }],
    ["fractional minute", { ...shift, startMinute: 1.5 }],
    ["empty id", { ...shift, id: "" }],
  ])("rejects a shift with %s", (_, bad) => {
    expect(ShiftSchema.safeParse(bad).success).toBe(false);
  });

  it.each([
    ["negative hours cap", { ...staff, maxWeeklyMinutes: -60 }],
    ["inverted availability", { ...staff, availability: [{ startMinute: 100, endMinute: 50 }] }],
    ["missing name", { ...staff, name: "" }],
  ])("rejects staff with %s", (_, bad) => {
    expect(StaffSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects duplicate staff ids", () => {
    expect(RosterInputSchema.safeParse({ roles: [], staff: [staff, staff], shifts: [] }).success).toBe(false);
  });
});
