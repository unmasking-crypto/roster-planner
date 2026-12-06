import { connection } from "next/server";
import { getPrisma } from "@/infrastructure/db/client";
import { checkHealth } from "@/infrastructure/health";

export async function GET() {
  await connection(); // never prerender: health must reflect the live database
  const health = await checkHealth(() => getPrisma().$queryRaw`SELECT 1`);
  return Response.json(health, {
    status: health.status === "ok" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
