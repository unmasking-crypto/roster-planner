export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

type Window = { start: number; count: number };

/** Fixed-window limiter, state in process memory (ADR 0005). */
export function createRateLimiter(opts: { max: number; windowMs: number; now?: () => number }) {
  const now = opts.now ?? Date.now;
  const windows = new Map<string, Window>();

  return function check(key: string): RateLimitResult {
    const t = now();
    let w = windows.get(key);
    if (!w || t - w.start >= opts.windowMs) {
      // shortcut: expired keys are only dropped when the map grows large; use a shared store (Redis) before scaling out.
      if (windows.size > 10_000) for (const [k, v] of windows) if (t - v.start >= opts.windowMs) windows.delete(k);
      w = { start: t, count: 0 };
      windows.set(key, w);
    }
    w.count += 1;
    if (w.count <= opts.max) return { allowed: true };
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((w.start + opts.windowMs - t) / 1000)) };
  };
}

/** Client key: last X-Forwarded-For hop (the one our trusted proxy appends), else X-Real-IP, else one shared bucket. */
export function clientKey(headers: Headers): string {
  const hops = headers.get("x-forwarded-for")?.split(",").map((h) => h.trim()).filter(Boolean);
  return hops?.at(-1) ?? headers.get("x-real-ip") ?? "unknown";
}
