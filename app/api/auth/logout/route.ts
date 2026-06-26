import { NextResponse } from "next/server";
import { audit, getAuthUser, revokeSession } from "@/lib/auth";
import { logServerError } from "@/lib/runtime";

export async function POST() {
  const user = await getAuthUser();
  try {
    await revokeSession();
    if (user) await audit("LOGOUT", "User", user.id, undefined, user.id);
  } catch (error) {
    logServerError("auth-logout", error);
  }
  return NextResponse.json({ ok: true });
}
