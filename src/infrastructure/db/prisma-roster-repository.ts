import type { RosterRepository } from "@/application/generate-roster";
import { RosterInputSchema } from "@/domain/schemas";
import { log } from "../logger";
import type { PrismaClient } from "./generated/client";

export function prismaRosterRepository(prisma: PrismaClient): RosterRepository {
  return {
    async loadWeek() {
      const [roles, staff, shifts] = await Promise.all([
        prisma.role.findMany({ orderBy: { id: "asc" } }),
        prisma.staff.findMany({
          orderBy: { id: "asc" },
          include: {
            roles: { select: { id: true }, orderBy: { id: "asc" } },
            availability: { select: { startMinute: true, endMinute: true }, orderBy: { startMinute: "asc" } },
          },
        }),
        prisma.shift.findMany({ orderBy: [{ startMinute: "asc" }, { id: "asc" }] }),
      ]);
      // Trust boundary: rows are checked against the domain schema before the scheduler sees them.
      const result = RosterInputSchema.safeParse({
        roles,
        staff: staff.map(({ roles: staffRoles, ...s }) => ({ ...s, roleIds: staffRoles.map((r) => r.id) })),
        shifts,
      });
      if (!result.success) {
        const paths = [...new Set(result.error.issues.map((i) => i.path.join(".")))].slice(0, 10).join(", ");
        log("error", "roster_data_invalid", { paths });
        throw new InvalidRosterDataError();
      }
      return result.data;
    },
  };
}

/** Stored data broke a domain invariant; the roster is withheld rather than built from bad data. */
export class InvalidRosterDataError extends Error {
  constructor() {
    super("Stored roster data failed validation");
    this.name = "InvalidRosterDataError";
  }
}
