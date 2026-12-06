import { afterAll, describe, expect, it } from "vitest";
import { createMigratedDatabaseUrl } from "@/test/migrated-database";
import { createPrismaClient } from "./client";
import { prismaRosterRepository } from "./prisma-roster-repository";

describe("prismaRosterRepository", () => {
  const prisma = createPrismaClient(createMigratedDatabaseUrl());
  afterAll(() => prisma.$disconnect());

  it("loads the week as domain objects", async () => {
    await prisma.role.createMany({ data: [{ id: "cook", name: "Cook" }, { id: "nurse", name: "Nurse" }] });
    await prisma.staff.create({
      data: {
        id: "p1",
        name: "Alex",
        maxWeeklyMinutes: 2400,
        roles: { connect: [{ id: "nurse" }, { id: "cook" }] },
        availability: { create: [{ startMinute: 1440, endMinute: 2880 }, { startMinute: 0, endMinute: 600 }] },
      },
    });
    await prisma.shift.create({ data: { id: "s1", roleId: "nurse", startMinute: 480, endMinute: 960 } });

    expect(await prismaRosterRepository(prisma).loadWeek()).toEqual({
      roles: [{ id: "cook", name: "Cook" }, { id: "nurse", name: "Nurse" }],
      staff: [
        {
          id: "p1",
          name: "Alex",
          maxWeeklyMinutes: 2400,
          roleIds: ["cook", "nurse"],
          availability: [{ startMinute: 0, endMinute: 600 }, { startMinute: 1440, endMinute: 2880 }],
        },
      ],
      shifts: [{ id: "s1", roleId: "nurse", startMinute: 480, endMinute: 960 }],
    });
  });
});
