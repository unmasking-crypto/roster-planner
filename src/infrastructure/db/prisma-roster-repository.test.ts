import { afterAll, describe, expect, it, vi } from "vitest";
import { createMigratedDatabaseUrl } from "@/test/migrated-database";
import { createPrismaClient } from "./client";
import { InvalidRosterDataError, prismaRosterRepository } from "./prisma-roster-repository";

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

  it("withholds the week when a stored row breaks the domain schema", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    await prisma.shift.create({ data: { id: "bad", roleId: "nurse", startMinute: 900, endMinute: 600 } });
    await expect(prismaRosterRepository(prisma).loadWeek()).rejects.toBeInstanceOf(InvalidRosterDataError);
    expect(JSON.stringify(err.mock.calls)).toContain("roster_data_invalid");
    err.mockRestore();
  });
});
