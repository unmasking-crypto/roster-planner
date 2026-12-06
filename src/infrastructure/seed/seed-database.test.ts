import { afterAll, describe, expect, it } from "vitest";
import { createMigratedDatabaseUrl } from "@/test/migrated-database";
import { createPrismaClient } from "../db/client";
import { prismaRosterRepository } from "../db/prisma-roster-repository";
import { generateWeek } from "./generate-week";
import { seedDatabase } from "./seed-database";

describe("seedDatabase", () => {
  const prisma = createPrismaClient(createMigratedDatabaseUrl());
  afterAll(() => prisma.$disconnect());

  it("round-trips the generated week and is safe to re-run", async () => {
    const week = generateWeek();
    await seedDatabase(prisma, week);
    await seedDatabase(prisma, week);
    const loaded = await prismaRosterRepository(prisma).loadWeek();
    const sortById = <T extends { id: string }>(xs: T[]) => [...xs].sort((a, b) => a.id.localeCompare(b.id));
    expect(sortById(loaded.roles)).toEqual(sortById(week.roles));
    expect(sortById(loaded.shifts)).toEqual(sortById(week.shifts));
    expect(sortById(loaded.staff)).toEqual(
      sortById(week.staff).map((s) => ({ ...s, roleIds: [...s.roleIds].sort() })),
    );
  });
});
