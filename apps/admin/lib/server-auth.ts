import { scryptSync, timingSafeEqual, createHmac } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, storedHash] = stored.split(":");
  if (!salt || !storedHash) return false;
  try {
    const derived = scryptSync(plain, salt, 64);
    return timingSafeEqual(Buffer.from(storedHash, "hex"), derived);
  } catch {
    return false;
  }
}

function sign(payload: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "fallback-secret";
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createSessionToken(email: string): string {
  const payload = JSON.stringify({ email, exp: Date.now() + SESSION_TTL_MS });
  const b64 = Buffer.from(payload).toString("base64url");
  const sig = sign(b64);
  return `${b64}.${sig}`;
}

export function verifySessionToken(token: string): { email: string } | null {
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  if (sign(b64) !== sig) return null;
  try {
    const { email, exp } = JSON.parse(Buffer.from(b64, "base64url").toString());
    if (!email || Date.now() > exp) return null;
    return { email };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function sessionCookieOptions(token: string) {
  return {
    name: COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  };
}

export function clearCookieOptions() {
  return { name: COOKIE, value: "", maxAge: 0, path: "/" };
}
