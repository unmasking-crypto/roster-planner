import type { Interval, Shift, Staff } from "./schemas";

export const MIN_REST_MINUTES = 10 * 60;

export const REASONS = ["NOT_AVAILABLE", "MISSING_ROLE", "INSUFFICIENT_REST", "WEEKLY_HOURS_EXCEEDED"] as const;
export type Reason = (typeof REASONS)[number];

export const durationMinutes = (i: Interval) => i.endMinute - i.startMinute;

/** True when the union of the staff member's availability windows covers the whole shift. */
export function isAvailable(staff: Staff, shift: Interval): boolean {
  let coveredTo = shift.startMinute;
  const windows = [...staff.availability].sort((a, b) => a.startMinute - b.startMinute);
  for (const w of windows) {
    if (w.startMinute <= coveredTo && w.endMinute > coveredTo) coveredTo = w.endMinute;
  }
  return coveredTo >= shift.endMinute;
}

export const hasRole = (staff: Staff, shift: Shift) => staff.roleIds.includes(shift.roleId);

/** At least MIN_REST_MINUTES between the shift and every shift already assigned, on both sides (so no overlaps). */
export const hasRest = (assigned: Interval[], shift: Interval) =>
  assigned.every(
    (a) => a.endMinute + MIN_REST_MINUTES <= shift.startMinute || shift.endMinute + MIN_REST_MINUTES <= a.startMinute,
  );

export const withinWeeklyHours = (staff: Staff, assigned: Interval[], shift: Interval) =>
  assigned.reduce((sum, a) => sum + durationMinutes(a), durationMinutes(shift)) <= staff.maxWeeklyMinutes;

/** Every rule the staff member fails for this shift, given the shifts already assigned to them. Empty means eligible. */
export function violations(staff: Staff, shift: Shift, assigned: Interval[]): Reason[] {
  const failed: Reason[] = [];
  if (!isAvailable(staff, shift)) failed.push("NOT_AVAILABLE");
  if (!hasRole(staff, shift)) failed.push("MISSING_ROLE");
  if (!hasRest(assigned, shift)) failed.push("INSUFFICIENT_REST");
  if (!withinWeeklyHours(staff, assigned, shift)) failed.push("WEEKLY_HOURS_EXCEEDED");
  return failed;
}
