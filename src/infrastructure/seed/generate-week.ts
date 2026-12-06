import { RosterInputSchema, type RosterInput, type Shift, type Staff } from "@/domain/schemas";

/** Changing this (or the parameters below) changes the demo week; the seed tests will tell you if it still shows an unfilled shift. */
export const DEFAULT_SEED = 20261206;

const DAY = 24 * 60;
const at = (day: number, hour: number) => day * DAY + hour * 60;

const ROLES = [
  { id: "nurse", name: "Nurse" },
  { id: "cook", name: "Cook" },
  { id: "clerk", name: "Clerk" },
];
const NAMES = ["Avery", "Blake", "Casey", "Devon", "Emery", "Finley", "Harper", "Jordan"];
const CAPS = [20 * 60, 30 * 60, 38 * 60];
const WINDOWS = [
  [6, 18],
  [12, 24],
  [0, 24],
];
const DAILY_SHIFTS: [roleId: string, start: number, end: number][] = [
  ["nurse", 7, 15],
  ["nurse", 15, 23],
  ["cook", 10, 18],
  ["clerk", 9, 17],
];

/** mulberry32: tiny deterministic PRNG, so the same seed always gives the same week. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateWeek(seed = DEFAULT_SEED): RosterInput {
  const random = mulberry32(seed);
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];

  const staff: Staff[] = NAMES.map((name, i) => {
    const first = pick(ROLES).id;
    const second = random() < 0.4 ? pick(ROLES).id : first;
    const availability = [];
    for (let day = 0; day < 7; day++) {
      if (random() < 0.7) {
        const [start, end] = pick(WINDOWS);
        availability.push({ startMinute: at(day, start), endMinute: at(day, end) });
      }
    }
    return { id: `staff-${i + 1}`, name, roleIds: [...new Set([first, second])], maxWeeklyMinutes: pick(CAPS), availability };
  });

  const shifts: Shift[] = [];
  for (let day = 0; day < 7; day++) {
    for (const [roleId, start, end] of DAILY_SHIFTS) {
      shifts.push({ id: `shift-d${day + 1}-${roleId}-${start}`, roleId, startMinute: at(day, start), endMinute: at(day, end) });
    }
  }

  // Validate like any other boundary input: a generator bug must fail the seed, not reach the DB.
  return RosterInputSchema.parse({ roles: ROLES, staff, shifts });
}
