import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { shiftsArb, staffListArb } from "@/test/arbitraries";
import { violations } from "./rules";
import { buildRoster } from "./scheduler";
import type { Shift, Staff } from "./schemas";

const day = { startMinute: 0, endMinute: 1440 };
const alex: Staff = { id: "p1", name: "Alex", roleIds: ["nurse", "cook"], maxWeeklyMinutes: 2400, availability: [day] };
const bo: Staff = { id: "p2", name: "Bo", roleIds: ["nurse"], maxWeeklyMinutes: 2400, availability: [day] };

describe("buildRoster: examples", () => {
  it("fills the most constrained shift first", () => {
    // Only Alex can cook. Taking shifts by start time would give Alex the nurse shift and leave cook unfilled.
    const nurse: Shift = { id: "nurse", roleId: "nurse", startMinute: 480, endMinute: 960 };
    const cook: Shift = { id: "cook", roleId: "cook", startMinute: 540, endMinute: 1020 };
    expect(buildRoster([alex, bo], [nurse, cook])).toEqual({
      assignments: [
        { shiftId: "cook", staffId: "p1" },
        { shiftId: "nurse", staffId: "p2" },
      ],
      unfilled: [],
    });
  });

  it("reports an unfillable shift with reason counts instead of guessing", () => {
    const night: Shift = { id: "night", roleId: "cook", startMinute: 1380, endMinute: 1800 };
    expect(buildRoster([alex, bo], [night])).toEqual({
      assignments: [],
      unfilled: [
        {
          shiftId: "night",
          reasons: { NOT_AVAILABLE: 2, MISSING_ROLE: 1, INSUFFICIENT_REST: 0, WEEKLY_HOURS_EXCEEDED: 0 },
          candidates: [{ staffId: "p1", reasons: ["NOT_AVAILABLE"], assignedMinutes: 0 }],
        },
      ],
    });
  });

  it("spreads work to the staff member with fewer assigned minutes", () => {
    const week = Array.from({ length: 3 }, (_, d) => ({ startMinute: d * 1440, endMinute: (d + 1) * 1440 }));
    const a = { ...bo, id: "p1", availability: week };
    const b = { ...bo, id: "p2", availability: week };
    const shifts: Shift[] = [0, 1, 2].map((d) => ({
      id: `d${d}`,
      roleId: "nurse",
      startMinute: d * 1440 + 480,
      endMinute: d * 1440 + 960,
    }));
    const { assignments } = buildRoster([a, b], shifts);
    expect(assignments.map((x) => x.staffId)).toEqual(["p1", "p2", "p1"]);
  });
});

describe("buildRoster: unfilled explanations", () => {
  it("names the conflicting shift when rest blocks the only role holder", () => {
    const early: Shift = { id: "early", roleId: "cook", startMinute: 480, endMinute: 960 };
    const late: Shift = { id: "late", roleId: "cook", startMinute: 1020, endMinute: 1380 };
    const [unfilled] = buildRoster([alex, bo], [early, late]).unfilled;
    expect(unfilled.candidates).toEqual([
      { staffId: "p1", reasons: ["INSUFFICIENT_REST"], assignedMinutes: 480, restConflictShiftId: "early" },
    ]);
  });
});

describe("buildRoster: invariants", () => {
  const week = fc.record({ staff: staffListArb(), shifts: shiftsArb() });

  it("validity: every assignment passes all four rules", () => {
    fc.assert(
      fc.property(week, ({ staff, shifts }) => {
        const { assignments } = buildRoster(staff, shifts);
        for (const p of staff) {
          const mine = assignments.filter((a) => a.staffId === p.id).map((a) => shifts.find((s) => s.id === a.shiftId)!);
          for (const s of mine) expect(violations(p, s, mine.filter((o) => o !== s))).toEqual([]);
        }
      }),
    );
  });

  it("completeness: every shift is assigned or unfilled, exactly once", () => {
    fc.assert(
      fc.property(week, ({ staff, shifts }) => {
        const { assignments, unfilled } = buildRoster(staff, shifts);
        const seen = [...assignments.map((a) => a.shiftId), ...unfilled.map((u) => u.shiftId)].sort();
        expect(seen).toEqual(shifts.map((s) => s.id).sort());
      }),
    );
  });

  it("honest reasons: nobody could have taken an unfilled shift", () => {
    fc.assert(
      fc.property(week, ({ staff, shifts }) => {
        const { assignments, unfilled } = buildRoster(staff, shifts);
        for (const u of unfilled) {
          const shift = shifts.find((s) => s.id === u.shiftId)!;
          for (const p of staff) {
            // Rules only get stricter as shifts are added, so failing now means failing when it was considered.
            const mine = assignments.filter((a) => a.staffId === p.id).map((a) => shifts.find((s) => s.id === a.shiftId)!);
            expect(violations(p, shift, mine).length).toBeGreaterThan(0);
          }
          const total = Object.values(u.reasons).reduce((a, b) => a + b, 0);
          expect(total).toBeGreaterThanOrEqual(staff.length);
        }
      }),
    );
  });

  it("candidates: exactly the role holders, each blocked by at least one rule, rest clashes named", () => {
    fc.assert(
      fc.property(week, ({ staff, shifts }) => {
        const shiftById = new Map(shifts.map((s) => [s.id, s]));
        for (const u of buildRoster(staff, shifts).unfilled) {
          const shift = shiftById.get(u.shiftId)!;
          const holders = staff.filter((p) => p.roleIds.includes(shift.roleId)).map((p) => p.id).sort();
          expect(u.candidates.map((c) => c.staffId).sort()).toEqual(holders);
          for (const c of u.candidates) {
            expect(c.reasons.length).toBeGreaterThan(0);
            expect(c.reasons).not.toContain("MISSING_ROLE");
            expect(c.restConflictShiftId !== undefined).toBe(c.reasons.includes("INSUFFICIENT_REST"));
          }
        }
      }),
    );
  });

  it("determinism: input order does not change the roster", () => {
    fc.assert(
      fc.property(week, ({ staff, shifts }) => {
        expect(buildRoster([...staff].reverse(), [...shifts].reverse())).toEqual(buildRoster(staff, shifts));
      }),
    );
  });
});
