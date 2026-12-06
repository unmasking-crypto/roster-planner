import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Proves the layer rules in eslint.config.mjs actually fire (ADR 0001).
const eslint = new ESLint();

async function lintErrors(filePath: string, code: string, ruleId: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((m) => m.ruleId === ruleId);
}

const boundaryErrors = (from: string, importPath: string) =>
  lintErrors(from, `import * as m from "${importPath}";\nexport const x = m;\n`, "boundaries/dependencies");

describe("layer boundaries", () => {
  it.each([
    ["src/domain/x.ts", "@/app/page"],
    ["src/ui/x.ts", "@/app/page"],
    ["src/application/x.ts", "@/app/page"],
    ["src/infrastructure/x.ts", "@/app/page"],
  ])("rejects %s importing %s", async (from, to) => {
    expect(await boundaryErrors(from, to)).toHaveLength(1);
  });

  it("allows app to import app", async () => {
    expect(await boundaryErrors("src/app/x.ts", "@/app/page")).toHaveLength(0);
  });
});

describe("zod choke points", () => {
  const readsEnv = "export const u = process.env.DATABASE_URL;\n";

  it("rejects process.env outside env.ts", async () => {
    expect(await lintErrors("src/application/x.ts", readsEnv, "no-restricted-properties")).toHaveLength(1);
  });

  it("allows process.env in env.ts", async () => {
    expect(await lintErrors("src/infrastructure/env.ts", readsEnv, "no-restricted-properties")).toHaveLength(0);
  });

  it("rejects request APIs outside app", async () => {
    const code = 'import { headers } from "next/headers";\nexport const h = headers;\n';
    expect(await lintErrors("src/domain/x.ts", code, "no-restricted-imports")).toHaveLength(1);
  });
});
