import type { RosterRepository } from "@/application/generate-roster";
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
      return {
        roles,
        staff: staff.map(({ roles: staffRoles, ...s }) => ({ ...s, roleIds: staffRoles.map((r) => r.id) })),
        shifts,
      };
    },
  };
}
