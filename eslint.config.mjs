import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

// Layer rules from docs/adr/0001-layered-architecture.md. Default is disallow.
const layer = (type) => ({ to: { element: { types: type } } });

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    // src/proxy.ts is Next's single-file entry point; boundary elements only match folders. It stays thin (see file).
    ignores: ["src/proxy.ts"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "domain", pattern: "src/domain" },
        { type: "application", pattern: "src/application" },
        { type: "infrastructure", pattern: "src/infrastructure" },
        { type: "ui", pattern: "src/ui" },
        { type: "app", pattern: "src/app" },
        { type: "test-support", pattern: "src/test" },
      ],
      "boundaries/files": [{ pattern: "**/*.test.{ts,tsx}", category: "test" }],
    },
    rules: {
      "boundaries/no-unknown-files": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            { from: { element: { types: "domain" } }, allow: layer("domain") },
            { from: { element: { types: "application" } }, allow: layer(["application", "domain"]) },
            {
              from: { element: { types: "infrastructure" } },
              allow: layer(["infrastructure", "application", "domain"]),
            },
            { from: { element: { types: "ui" } }, allow: layer("ui") },
            // app is the composition root: it wires infrastructure into use cases.
            {
              from: { element: { types: "app" } },
              allow: layer(["app", "application", "infrastructure", "ui"]),
            },
            {
              from: { element: { types: "app" } },
              allow: { ...layer("domain"), dependency: { kind: "type" } },
            },
            { from: { element: { types: "test-support" } }, allow: layer(["test-support", "domain"]) },
            { from: { file: { categories: "test" } }, allow: layer("test-support") },
          ],
        },
      ],
    },
  },
  // Zod choke points (docs/engineering.md › Validation): env is read and parsed in one place.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/infrastructure/env.ts", "src/**/*.test.{ts,tsx}", "src/test/**"],
    rules: {
      "no-restricted-properties": [
        "error",
        { object: "process", property: "env", message: "Read config through getEnv() in src/infrastructure/env.ts." },
      ],
    },
  },
  // Request input (NextRequest, headers, cookies) is only read in app; inner layers stay framework-free.
  {
    files: ["src/{domain,application,infrastructure,ui}/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["next/server", "next/headers"], message: "Request input is parsed in src/app only." }] },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts", "src/infrastructure/db/generated/**"]),
]);

export default eslintConfig;
