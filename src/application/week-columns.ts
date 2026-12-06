import type { RosterResult } from "./generate-roster";

export const MINUTES_PER_DAY = 1440;
export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export type ShiftBlock = {
  shiftId: string;
  roleName: string;
  startMinute: number;
  endMinute: number;
  /** Set when filled; undefined means unfilled. */
  staffName?: string;
};

export type DayColumn = { day: DayKey; blocks: ShiftBlock[] };

/** Groups shifts into Mon–Sun columns by start day, ordered by start time. Overnight shifts sit under the day they start. */
export function weekColumns(roster: RosterResult): DayColumn[] {
  const roleName = new Map(roster.roles.map((r) => [r.id, r.name]));
  const staffName = new Map(roster.staff.map((s) => [s.id, s.name]));
  const assignee = new Map(roster.assignments.map((a) => [a.shiftId, staffName.get(a.staffId)]));
  const columns: DayColumn[] = DAY_KEYS.map((day) => ({ day, blocks: [] }));
  const sorted = [...roster.shifts].sort((a, b) => a.startMinute - b.startMinute || (a.id < b.id ? -1 : 1));
  for (const s of sorted) {
    columns[Math.min(6, Math.floor(s.startMinute / MINUTES_PER_DAY))].blocks.push({
      shiftId: s.id,
      roleName: roleName.get(s.roleId) ?? s.roleId,
      startMinute: s.startMinute,
      endMinute: s.endMinute,
      staffName: assignee.get(s.id),
    });
  }
  return columns;
}
