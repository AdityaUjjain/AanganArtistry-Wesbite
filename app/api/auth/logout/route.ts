import { NextResponse } from "next/server";
import { audit, getAuthUser, revokeSession } from "@/lib/auth";

export async function POST() {
  const user = await getAuthUser();
  await revokeSession();
  if (user) await audit("LOGOUT", "User", user.id, undefined, user.id);
  return NextResponse.json({ ok: true });
}
