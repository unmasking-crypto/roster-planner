import type { RosterResult } from "./generate-roster";
import { DAY_KEYS, MINUTES_PER_DAY, type DayKey } from "./week-columns";

export type RosterFilter = { day?: DayKey; roleId?: string };

/** Narrows shifts (and their assignments/unfilled entries) to a day and/or role. Staff and roles stay whole. */
export function filterRoster(roster: RosterResult, filter: RosterFilter): RosterResult {
  const dayIndex = filter.day ? DAY_KEYS.indexOf(filter.day) : undefined;
  const shifts = roster.shifts.filter(
    (s) =>
      (dayIndex === undefined || Math.min(6, Math.floor(s.startMinute / MINUTES_PER_DAY)) === dayIndex) &&
      (filter.roleId === undefined || s.roleId === filter.roleId),
  );
  const keep = new Set(shifts.map((s) => s.id));
  return {
    ...roster,
    shifts,
    assignments: roster.assignments.filter((a) => keep.has(a.shiftId)),
    unfilled: roster.unfilled.filter((u) => keep.has(u.shiftId)),
  };
}
