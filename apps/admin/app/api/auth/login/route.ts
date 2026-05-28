import { NextRequest, NextResponse } from "next/server";
import { verifyPassword, createSessionToken, sessionCookieOptions } from "@/lib/server-auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminEmail || !passwordHash) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  if (email !== adminEmail || !verifyPassword(password, passwordHash)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = createSessionToken(email);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieOptions(token));
  return res;
}
