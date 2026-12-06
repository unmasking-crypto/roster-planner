import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** A fresh SQLite file with the real migrations applied via the Prisma CLI. Returns its URL. */
export function createMigratedDatabaseUrl(): string {
  const url = `file:${join(mkdtempSync(join(tmpdir(), "roster-")), "test.db")}`;
  execFileSync("npx", ["prisma", "migrate", "deploy"], { env: { ...process.env, DATABASE_URL: url }, stdio: "ignore" });
  return url;
}
