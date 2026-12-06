import type { RosterInput } from "@/domain/schemas";
import type { PrismaClient } from "../db/generated/client";

/** Replaces all roster data with the given week in one transaction, so re-running the seed is safe. */
export async function seedDatabase(prisma: PrismaClient, week: RosterInput): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.shift.deleteMany();
    await tx.availability.deleteMany();
    await tx.staff.deleteMany();
    await tx.role.deleteMany();
    await tx.role.createMany({ data: week.roles });
    for (const { roleIds, availability, ...staff } of week.staff) {
      await tx.staff.create({
        data: { ...staff, roles: { connect: roleIds.map((id) => ({ id })) }, availability: { create: availability } },
      });
    }
    await tx.shift.createMany({ data: week.shifts });
  });
}
