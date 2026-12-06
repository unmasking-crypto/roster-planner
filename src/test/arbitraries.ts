import fc from "fast-check";
import { WEEK_MINUTES, type Interval, type Shift, type Staff } from "@/domain/schemas";

export const ROLE_IDS = ["nurse", "cook", "clerk"] as const;

/** A valid interval inside the week, at most 12h long. */
export const intervalArb: fc.Arbitrary<Interval> = fc
  .integer({ min: 0, max: WEEK_MINUTES - 1 })
  .chain((start) =>
    fc
      .integer({ min: start + 1, max: Math.min(start + 720, WEEK_MINUTES) })
      .map((end) => ({ startMinute: start, endMinute: end })),
  );

const shiftArb = (id: string): fc.Arbitrary<Shift> =>
  fc.record({ interval: intervalArb, roleId: fc.constantFrom(...ROLE_IDS) }).map(({ interval, roleId }) => ({
    id,
    roleId,
    ...interval,
  }));

const staffArb = (id: string): fc.Arbitrary<Staff> =>
  fc.record({
    id: fc.constant(id),
    name: fc.constant(`Staff ${id}`),
    roleIds: fc.subarray([...ROLE_IDS], { minLength: 1 }),
    maxWeeklyMinutes: fc.integer({ min: 0, max: 3000 }),
    availability: fc.array(intervalArb, { maxLength: 6 }),
  });

/** Ids are unique by construction so property tests can rely on them. */
export const shiftsArb = (maxLength = 12) =>
  fc.integer({ min: 0, max: maxLength }).chain((n) => fc.tuple(...Array.from({ length: n }, (_, i) => shiftArb(`s${i}`))));

export const staffListArb = (maxLength = 6) =>
  fc.integer({ min: 0, max: maxLength }).chain((n) => fc.tuple(...Array.from({ length: n }, (_, i) => staffArb(`p${i}`))));

export { shiftArb, staffArb };
