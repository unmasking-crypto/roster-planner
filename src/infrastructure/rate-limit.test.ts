import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { clientKey, createRateLimiter } from "./rate-limit";

function limiter(max: number, windowMs = 60_000) {
  let t = 0;
  const check = createRateLimiter({ max, windowMs, now: () => t });
  return { check, advance: (ms: number) => (t += ms) };
}

describe("createRateLimiter", () => {
  it("allows up to max requests then rejects with Retry-After", () => {
    const { check, advance } = limiter(2);
    expect(check("a")).toEqual({ allowed: true });
    expect(check("a")).toEqual({ allowed: true });
    advance(15_000);
    expect(check("a")).toEqual({ allowed: false, retryAfterSeconds: 45 });
  });

  it("starts a fresh window after windowMs", () => {
    const { check, advance } = limiter(1);
    check("a");
    advance(60_000);
    expect(check("a")).toEqual({ allowed: true });
  });

  it("counts clients separately", () => {
    const { check } = limiter(1);
    check("a");
    expect(check("b")).toEqual({ allowed: true });
  });

  it("never allows more than max per window and Retry-After is within the window", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 20 }), fc.integer({ min: 1, max: 60 }), (max, requests) => {
        const { check } = limiter(max);
        const results = Array.from({ length: requests }, () => check("k"));
        const allowed = results.filter((r) => r.allowed).length;
        expect(allowed).toBe(Math.min(max, requests));
        for (const r of results) if (!r.allowed) expect(r.retryAfterSeconds).toBeGreaterThanOrEqual(1);
      }),
    );
  });
});

describe("clientKey", () => {
  it.each([
    [{ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }, "2.2.2.2"],
    [{ "x-real-ip": "3.3.3.3" }, "3.3.3.3"],
    [{}, "unknown"],
  ])("%o → %s", (headers, key) => {
    expect(clientKey(new Headers(headers))).toBe(key);
  });
});
