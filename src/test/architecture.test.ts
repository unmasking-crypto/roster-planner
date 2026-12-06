import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Proves the layer rules in eslint.config.mjs actually fire (ADR 0001).
const eslint = new ESLint();

async function boundaryErrors(fromFile: string, importPath: string) {
  const [result] = await eslint.lintText(`import * as m from "${importPath}";\nexport const x = m;\n`, {
    filePath: fromFile,
  });
  return result.messages.filter((m) => m.ruleId === "boundaries/dependencies");
}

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
