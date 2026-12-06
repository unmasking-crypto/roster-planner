import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma's CLI does not read .env; Node's built-in loader avoids a dotenv dependency. CI sets the var directly.
if (existsSync(".env")) process.loadEnvFile();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL ?? "file:./dev.db" },
});
