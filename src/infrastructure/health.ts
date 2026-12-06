import { log } from "./logger";

export type Health = { status: "ok"; database: "ok" } | { status: "error"; database: "unavailable" };

/** Pings the database. Failure detail is logged by name only, never returned. */
export async function checkHealth(ping: () => Promise<unknown>): Promise<Health> {
  try {
    await ping();
    return { status: "ok", database: "ok" };
  } catch (error) {
    log("warn", "health_check_failed", { reason: error instanceof Error ? error.name : "unknown" });
    return { status: "error", database: "unavailable" };
  }
}
