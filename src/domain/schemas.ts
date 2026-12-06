import { z } from "zod";

/** Minutes in the single planning week; times are minutes from Monday 00:00 (ADR 0003). */
export const WEEK_MINUTES = 7 * 24 * 60;

const id = z.string().min(1);
const minute = z.number().int().min(0).max(WEEK_MINUTES);
const endsAfterStart = (i: { startMinute: number; endMinute: number }) => i.endMinute > i.startMinute;
const endMessage = { message: "endMinute must be after startMinute", path: ["endMinute"] };

export const IntervalSchema = z.object({ startMinute: minute, endMinute: minute }).refine(endsAfterStart, endMessage);

export const RoleSchema = z.object({ id, name: z.string().min(1) });

export const StaffSchema = z.object({
  id,
  name: z.string().min(1),
  roleIds: z.array(id),
  maxWeeklyMinutes: z.number().int().min(0).max(WEEK_MINUTES),
  availability: z.array(IntervalSchema),
});

export const ShiftSchema = z
  .object({ id, roleId: id, startMinute: minute, endMinute: minute })
  .refine(endsAfterStart, endMessage);

const uniqueIds = (items: { id: string }[]) => new Set(items.map((i) => i.id)).size === items.length;

// The scheduler indexes staff and shifts by id, so duplicates would silently merge two people or shifts.
export const RosterInputSchema = z.object({
  roles: z.array(RoleSchema).refine(uniqueIds, "role ids must be unique"),
  staff: z.array(StaffSchema).refine(uniqueIds, "staff ids must be unique"),
  shifts: z.array(ShiftSchema).refine(uniqueIds, "shift ids must be unique"),
});

export type Interval = z.infer<typeof IntervalSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type Staff = z.infer<typeof StaffSchema>;
export type Shift = z.infer<typeof ShiftSchema>;
export type RosterInput = z.infer<typeof RosterInputSchema>;
