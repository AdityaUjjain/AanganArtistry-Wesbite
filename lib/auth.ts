import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/runtime";
import { getAuthEnv } from "@/lib/env";

const accessCookie = "aangan_access";
const encoder = new TextEncoder();

export type AuthUser = { id: string; email: string; name: string; role: string };

function getAuthSecret() {
  return encoder.encode(getAuthEnv().JWT_ACCESS_SECRET);
}

export async function createSession(user: AuthUser) {
  const secret = getAuthSecret();
  const accessToken = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("15m").sign(secret);
  const cookieStore = await cookies();
  const secure = process.env.NODE_ENV === "production";
  cookieStore.set(accessCookie, accessToken, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 15 * 60 });
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get(accessCookie)?.value;
  if (!token) return null;
  try {
    const secret = getAuthSecret();
    const { payload } = await jwtVerify(token, secret);
    return { id: String(payload.id), email: String(payload.email), name: String(payload.name), role: String(payload.role) };
  } catch (error) {
    logServerError("authentication", error);
    return null;
  }
}

export async function requireAdmin() {
  const user = await getAuthUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function revokeSession() {
  const cookieStore = await cookies();
  cookieStore.delete(accessCookie);
}

export async function audit(action: string, entity: string, entityId?: string, metadata?: unknown, userId?: string) {
  const requestHeaders = await headers();
  try {
    await db.auditLog.create({
      data: {
        action,
        entity,
        entityId,
        metadata: metadata ? JSON.stringify(metadata) : null,
        userId,
        ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
      }
    });
  } catch (error) {
    logServerError("audit-log", error);
  }
}
