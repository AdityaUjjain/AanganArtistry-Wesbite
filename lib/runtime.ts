import { NextResponse } from "next/server";

export function logServerError(scope: string, error: unknown) {
  console.error(`[${scope}]`, error instanceof Error ? { name: error.name, message: error.message } : { message: "Unknown server error" });
}

export function serviceUnavailable(message = "Service temporarily unavailable.") {
  return NextResponse.json({ error: message }, { status: 503 });
}
