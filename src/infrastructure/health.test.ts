import { describe, expect, it, vi } from "vitest";
import { checkHealth } from "./health";

describe("checkHealth", () => {
  it("reports ok when the database answers", async () => {
    expect(await checkHealth(async () => 1)).toEqual({ status: "ok", database: "ok" });
  });

  it("reports unavailable without leaking the error", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await checkHealth(async () => {
      throw new Error("SQLITE_CANTOPEN /secret/path/dev.db");
    });
    expect(result).toEqual({ status: "error", database: "unavailable" });
    expect(JSON.stringify(err.mock.calls)).not.toMatch(/secret|SQLITE/);
    err.mockRestore();
  });
});
