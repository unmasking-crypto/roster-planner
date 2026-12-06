import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPrismaClient, getPrisma } from "./client";

describe("prisma client", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("connects to a SQLite file through the better-sqlite3 adapter", async () => {
    const url = `file:${join(mkdtempSync(join(tmpdir(), "roster-")), "t.db")}`;
    const prisma = createPrismaClient(url);
    const [row] = await prisma.$queryRaw<{ one: number }[]>`SELECT 1 AS one`;
    expect(Number(row.one)).toBe(1);
    await prisma.$disconnect();
  });

  it("reuses one client per process", () => {
    vi.stubEnv("DATABASE_URL", "file::memory:");
    expect(getPrisma()).toBe(getPrisma());
  });
});
