import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    // shortcut: allows an empty suite until the first domain tests land; remove with the domain PR.
    passWithNoTests: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      // Route files stay thin (zod → use case → render) and are exercised by `next build`.
      exclude: ["src/**/*.test.{ts,tsx}", "src/app/**", "src/proxy.ts", "src/test/**", "src/infrastructure/db/generated/**"],
      reporter: ["text", "json-summary"],
      thresholds: { lines: 70, functions: 70, branches: 70, statements: 70 },
    },
  },
});
