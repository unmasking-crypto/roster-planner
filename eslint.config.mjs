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
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);

export default eslintConfig;
