import { getPrisma } from "../src/infrastructure/db/client";
import { generateWeek } from "../src/infrastructure/seed/generate-week";
import { seedDatabase } from "../src/infrastructure/seed/seed-database";

async function main() {
  const week = generateWeek();
  const prisma = getPrisma();
  try {
    await seedDatabase(prisma, week);
  } finally {
    await prisma.$disconnect();
  }
  console.log(JSON.stringify({ event: "seeded", roles: week.roles.length, staff: week.staff.length, shifts: week.shifts.length }));
}

main().catch((error: unknown) => {
  // Name only: never print stack traces, SQL or paths.
  console.error(JSON.stringify({ event: "seed_failed", error: error instanceof Error ? error.name : "unknown" }));
  process.exit(1);
});
