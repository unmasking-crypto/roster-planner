import { REASONS, durationMinutes, hasRest, hasRole, isAvailable, violations, type Reason } from "./rules";
import type { Shift, Staff } from "./schemas";

export type Assignment = { shiftId: string; staffId: string };
/** A staff member who holds the shift's role but was blocked, with what blocked them. */
export type Candidate = {
  staffId: string;
  reasons: Reason[];
  assignedMinutes: number;
  /** Set when INSUFFICIENT_REST: the already-assigned shift that is too close. */
  restConflictShiftId?: string;
};
export type UnfilledShift = { shiftId: string; reasons: Record<Reason, number>; candidates: Candidate[] };
export type Roster = { assignments: Assignment[]; unfilled: UnfilledShift[] };

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Greedy, most-constrained-first (ADR 0002). Shifts with the fewest staff who are available and hold
 * the role go first; each goes to the eligible staff member with the fewest assigned minutes.
 * A shift nobody can take is reported with how many staff failed each rule, never guessed.
 */
export function buildRoster(staff: Staff[], shifts: Shift[]): Roster {
  const people = [...staff].sort(byId);
  const candidates = new Map(shifts.map((s) => [s.id, people.filter((p) => isAvailable(p, s) && hasRole(p, s)).length]));
  const order = [...shifts].sort(
    (a, b) => candidates.get(a.id)! - candidates.get(b.id)! || a.startMinute - b.startMinute || byId(a, b),
  );

  const assigned = new Map<string, Shift[]>(people.map((p) => [p.id, []]));
  const minutes = (p: Staff) => assigned.get(p.id)!.reduce((sum, s) => sum + durationMinutes(s), 0);
  const roster: Roster = { assignments: [], unfilled: [] };

  for (const shift of order) {
    const failures = people.map((p) => ({ p, failed: violations(p, shift, assigned.get(p.id)!) }));
    const eligible = failures.filter((f) => f.failed.length === 0).map((f) => f.p);
    if (eligible.length === 0) {
      const reasons = Object.fromEntries(REASONS.map((r) => [r, 0])) as Record<Reason, number>;
      for (const f of failures) for (const r of f.failed) reasons[r]++;
      // Only role holders are real candidates; listing everyone else's MISSING_ROLE explains nothing.
      const candidates = failures
        .filter((f) => hasRole(f.p, shift))
        .map(({ p, failed }): Candidate => {
          const clash = assigned.get(p.id)!.find((a) => !hasRest([a], shift));
          return { staffId: p.id, reasons: failed, assignedMinutes: minutes(p), ...(clash && { restConflictShiftId: clash.id }) };
        });
      roster.unfilled.push({ shiftId: shift.id, reasons, candidates });
      continue;
    }
    // people is sorted by id and reduce keeps the first minimum, so ties go to the lowest id.
    const pick = eligible.reduce((best, p) => (minutes(p) < minutes(best) ? p : best));
    assigned.get(pick.id)!.push(shift);
    roster.assignments.push({ shiftId: shift.id, staffId: pick.id });
  }
  return roster;
}
