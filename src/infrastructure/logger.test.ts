import { afterEach, describe, expect, it, vi } from "vitest";
import { log } from "./logger";

describe("log", () => {
  afterEach(() => vi.restoreAllMocks());

  it("writes one JSON line with level, event and fields", () => {
    const out = vi.spyOn(console, "log").mockImplementation(() => {});
    log("info", "request", { path: "/", status: 200 });
    const entry = JSON.parse(out.mock.calls[0][0] as string);
    expect(entry).toMatchObject({ level: "info", event: "request", path: "/", status: 200 });
    expect(typeof entry.time).toBe("string");
  });

  it("sends warnings and errors to stderr", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    log("warn", "rate_limited");
    log("error", "health_check_failed");
    expect(err).toHaveBeenCalledTimes(2);
  });
});
