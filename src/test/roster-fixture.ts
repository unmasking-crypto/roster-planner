import type { Roster } from "@/domain/scheduler";
import type { RosterInput } from "@/domain/schemas";

/** Small hand-built week (incl. an overnight shift) shared by the view tests. */

export const roster: RosterInput & Roster = {
  roles: [{ id: "nurse", name: "Nurse" }, { id: "cook", name: "Cook" }],
  staff: [
    { id: "p1", name: "Alex", roleIds: ["nurse"], maxWeeklyMinutes: 1200, availability: [] },
    { id: "p2", name: "Bo", roleIds: ["cook", "nurse"], maxWeeklyMinutes: 600, availability: [] },
  ],
  shifts: [
    { id: "late", roleId: "nurse", startMinute: 1320, endMinute: 1800 }, // Mon 22:00 → Tue 06:00
    { id: "early", roleId: "nurse", startMinute: 420, endMinute: 900 }, // Mon 07:00
    { id: "tue", roleId: "cook", startMinute: 1440 + 600, endMinute: 1440 + 1080 },
    { id: "sun", roleId: "cook", startMinute: 6 * 1440 + 600, endMinute: 6 * 1440 + 900 },
  ],
  assignments: [
    { shiftId: "early", staffId: "p1" },
    { shiftId: "tue", staffId: "p2" },
  ],
  unfilled: [
    { shiftId: "late", reasons: { NOT_AVAILABLE: 2, MISSING_ROLE: 0, INSUFFICIENT_REST: 0, WEEKLY_HOURS_EXCEEDED: 0 }, candidates: [] },
    { shiftId: "sun", reasons: { NOT_AVAILABLE: 1, MISSING_ROLE: 1, INSUFFICIENT_REST: 0, WEEKLY_HOURS_EXCEEDED: 0 }, candidates: [] },
  ],
};

