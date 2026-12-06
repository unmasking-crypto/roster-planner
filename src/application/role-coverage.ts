import type { RosterResult } from "./generate-roster";

export type RoleCoverage = { roleId: string; name: string; shifts: number; filled: number; staff: number };

/** Per role: demand, how much was filled and how many staff hold it, so a staffing gap is visible at a glance. */
export function roleCoverage(roster: RosterResult): RoleCoverage[] {
  const assigned = new Set(roster.assignments.map((a) => a.shiftId));
  return roster.roles.map((role) => {
    const shifts = roster.shifts.filter((s) => s.roleId === role.id);
    return {
      roleId: role.id,
      name: role.name,
      shifts: shifts.length,
      filled: shifts.filter((s) => assigned.has(s.id)).length,
      staff: roster.staff.filter((p) => p.roleIds.includes(role.id)).length,
    };
  });
}
