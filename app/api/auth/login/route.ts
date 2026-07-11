import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { audit, createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const loginSchema = z.object({ email: z.email(), password: z.string().min(8).max(200) });

export async function POST(request: Request) {
  const input = loginSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Invalid credentials." }, { status: 400 });
  try {
    const email = input.data.email.trim().toLowerCase();
    const user = await db.user.findUnique({ where: { email } });
    if (!user?.active || !(await bcrypt.compare(input.data.password, user.passwordHash))) {
      await audit("LOGIN_FAILED", "User", user?.id, { email });
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }
    const authUser = { id: user.id, email: user.email, name: user.name, role: user.role };
    await createSession(authUser);
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await audit("LOGIN", "User", user.id, undefined, user.id);
    return NextResponse.json({ user: authUser });
  } catch (error) {
    logServerError("auth-login", error);
    return serviceUnavailable("Unable to sign in right now.");
  }
}
