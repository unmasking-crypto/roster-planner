import { NextResponse, type NextRequest } from "next/server";
import { getEnv } from "@/infrastructure/env";
import { log } from "@/infrastructure/logger";
import { clientKey, createRateLimiter } from "@/infrastructure/rate-limit";

let check: ReturnType<typeof createRateLimiter> | undefined;

// Thin entry point: all logic lives in src/infrastructure/rate-limit.ts (tested there).
export function proxy(request: NextRequest) {
  const { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } = getEnv();
  check ??= createRateLimiter({ max: RATE_LIMIT_MAX, windowMs: RATE_LIMIT_WINDOW_MS });
  const result = check(clientKey(request.headers));
  if (result.allowed) return NextResponse.next();
  log("warn", "rate_limited", { path: request.nextUrl.pathname });
  return NextResponse.json(
    { error: "Too many requests" },
    { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds), "Cache-Control": "no-store" } },
  );
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
