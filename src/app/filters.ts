import { z } from "zod";
import type { RosterFilter } from "@/application/filter-roster";
import { DAY_KEYS } from "@/application/week-columns";

type SearchParams = Record<string, string | string[] | undefined>;
export type FilterName = "day" | "role";

// First value only; an empty value means "no filter", not an error.
const param = z.preprocess((v) => (Array.isArray(v) ? v[0] : v) || undefined, z.string().optional());

/**
 * Trust boundary for the page's URL. Each filter is validated on its own: an invalid one is dropped and
 * named in `reset` (the raw value is never echoed back), the valid one still applies.
 */
export function parseFilters(raw: SearchParams, roleIds: string[]): { filter: RosterFilter; reset: FilterName[] } {
  const filter: RosterFilter = {};
  const reset: FilterName[] = [];

  const day = param.parse(raw.day);
  if (day !== undefined) {
    const parsed = z.enum(DAY_KEYS).safeParse(day.toLowerCase());
    if (parsed.success) filter.day = parsed.data;
    else reset.push("day");
  }

  const role = param.parse(raw.role);
  if (role !== undefined) {
    const parsed = z.string().refine((id) => roleIds.includes(id)).safeParse(role);
    if (parsed.success) filter.roleId = parsed.data;
    else reset.push("role");
  }
  return { filter, reset };
}
