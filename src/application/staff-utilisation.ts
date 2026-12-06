import type { RosterResult } from "./generate-roster";

export type StaffUtilisation = {
  staffId: string;
  name: string;
  roles: string[];
  assignedMinutes: number;
  maxMinutes: number;
  shifts: number;
};

/** Per person: assigned minutes against their weekly cap, so spare capacity is visible. */
export function staffUtilisation(roster: RosterResult): StaffUtilisation[] {
  const roleName = new Map(roster.roles.map((r) => [r.id, r.name]));
  const shift = new Map(roster.shifts.map((s) => [s.id, s]));
  return roster.staff.map((p) => {
    const mine = roster.assignments.filter((a) => a.staffId === p.id).map((a) => shift.get(a.shiftId)!);
    return {
      staffId: p.id,
      name: p.name,
      roles: p.roleIds.map((id) => roleName.get(id) ?? id),
      assignedMinutes: mine.reduce((sum, s) => sum + s.endMinute - s.startMinute, 0),
      maxMinutes: p.maxWeeklyMinutes,
      shifts: mine.length,
    };
  });
}
