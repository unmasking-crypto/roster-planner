import { afterEach, describe, expect, it, vi } from "vitest";
import { parseEnv } from "./env";

const valid = { DATABASE_URL: "file:./dev.db" };

describe("parseEnv", () => {
  it("applies rate-limit defaults", () => {
    expect(parseEnv(valid)).toEqual({ ...valid, RATE_LIMIT_MAX: 60, RATE_LIMIT_WINDOW_MS: 60_000 });
  });

  it("coerces numeric strings", () => {
    expect(parseEnv({ ...valid, RATE_LIMIT_MAX: "5" }).RATE_LIMIT_MAX).toBe(5);
  });

  it.each([
    [{}, "DATABASE_URL"],
    [{ DATABASE_URL: "postgres://secret@host/db" }, "DATABASE_URL"],
    [{ ...valid, RATE_LIMIT_MAX: "-1" }, "RATE_LIMIT_MAX"],
    [{ ...valid, RATE_LIMIT_WINDOW_MS: "soon" }, "RATE_LIMIT_WINDOW_MS"],
  ])("rejects %o naming %s", (input, key) => {
    expect(() => parseEnv(input)).toThrow(key);
  });

  it("never echoes the rejected value", () => {
    expect(() => parseEnv({ DATABASE_URL: "postgres://secret@host/db" })).not.toThrow(/secret/);
  });
});

describe("getEnv", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("parses process.env once and caches it", async () => {
    vi.resetModules();
    vi.stubEnv("DATABASE_URL", "file:./a.db");
    const { getEnv } = await import("./env");
    expect(getEnv().DATABASE_URL).toBe("file:./a.db");
    vi.stubEnv("DATABASE_URL", "file:./b.db");
    expect(getEnv().DATABASE_URL).toBe("file:./a.db");
  });
});
