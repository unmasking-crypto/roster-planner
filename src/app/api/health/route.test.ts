import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => {} }));
const queryRaw = vi.fn();
vi.mock("@/infrastructure/db/client", () => ({ getPrisma: () => ({ $queryRaw: queryRaw }) }));

const { GET } = await import("./route");

describe("GET /api/health", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns 200 and no-store when the database answers", async () => {
    queryRaw.mockResolvedValueOnce([{ 1: 1 }]);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ status: "ok", database: "ok" });
  });

  it("returns 503 without detail when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    queryRaw.mockRejectedValueOnce(new Error("SQLITE_CANTOPEN /secret/dev.db"));
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.text()).not.toMatch(/secret|SQLITE/);
  });
});
