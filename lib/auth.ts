import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/runtime";

const accessCookie = "aangan_access";
const refreshCookie = "aangan_refresh";
const encoder = new TextEncoder();

export type AuthUser = { id: string; email: string; name: string; role: string };

function tokenHash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function getAuthSecret() {
  const secret = encoder.encode(process.env.AUTH_SECRET || "");
  if (secret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be set to at least 32 characters before authentication can create or verify sessions."
    );
  }
  return secret;
}

export async function createSession(user: AuthUser) {
  const secret = getAuthSecret();
  const refreshToken = randomBytes(48).toString("base64url");
  const requestHeaders = await headers();
  await db.session.create({
    data: {
      userId: user.id,
      refreshTokenHash: tokenHash(refreshToken),
      userAgent: requestHeaders.get("user-agent"),
      ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    }
  });
  const accessToken = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("15m").sign(secret);
  const cookieStore = await cookies();
  const secure = process.env.NODE_ENV === "production";
  cookieStore.set(accessCookie, accessToken, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 15 * 60 });
  cookieStore.set(refreshCookie, refreshToken, { httpOnly: true, secure, sameSite: "strict", path: "/api/auth", maxAge: 7 * 24 * 60 * 60 });
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get(accessCookie)?.value;
  if (!token) return null;
  try {
    const secret = getAuthSecret();
    const { payload } = await jwtVerify(token, secret);
    return { id: String(payload.id), email: String(payload.email), name: String(payload.name), role: String(payload.role) };
  } catch (error) {
    logServerError("auth-user", error);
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
  const refreshToken = cookieStore.get(refreshCookie)?.value;
  if (refreshToken) {
    try {
      await db.session.updateMany({ where: { refreshTokenHash: tokenHash(refreshToken), revokedAt: null }, data: { revokedAt: new Date() } });
    } catch (error) {
      logServerError("revoke-session", error);
    }
  }
  cookieStore.delete(accessCookie);
  cookieStore.delete(refreshCookie);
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
