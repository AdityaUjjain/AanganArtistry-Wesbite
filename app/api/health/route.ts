import { NextResponse } from "next/server";
import { checkDatabaseReadiness } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = await checkDatabaseReadiness();
  const healthy = database.connected && database.schemaReady;
  return NextResponse.json({
    status: healthy ? "ok" : "unavailable",
    runtime: "ok",
    database: database.connected ? "ok" : "unavailable",
    schema: database.schemaReady ? "ready" : "migration_required"
  }, { status: healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
