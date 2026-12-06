import { buildRoster, type Roster } from "@/domain/scheduler";
import type { RosterInput } from "@/domain/schemas";

/** Port: where the week's roles, staff and shifts come from. Implemented in infrastructure. */
export interface RosterRepository {
  loadWeek(): Promise<RosterInput>;
}

export type RosterResult = RosterInput & Roster;

/** Loads the week and builds its roster. Returns the inputs too so callers can show names and times. */
export async function generateRoster(repo: RosterRepository): Promise<RosterResult> {
  const week = await repo.loadWeek();
  return { ...week, ...buildRoster(week.staff, week.shifts) };
}
