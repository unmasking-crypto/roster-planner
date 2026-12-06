import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.stubEnv("DATABASE_URL", "file:./x.db");
vi.stubEnv("RATE_LIMIT_MAX", "2");
const { proxy } = await import("./proxy");

const request = () => new NextRequest("http://localhost/", { headers: { "x-forwarded-for": "4.4.4.4" } });

describe("proxy", () => {
  it("passes requests under the limit and returns 429 with Retry-After over it", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(proxy(request()).status).toBe(200);
    expect(proxy(request()).status).toBe(200);
    const limited = proxy(request());
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThanOrEqual(1);
  });
});
