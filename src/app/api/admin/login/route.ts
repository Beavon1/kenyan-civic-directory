import { adminToken } from "@/lib/admin";
import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const expected = adminToken();
  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "Admin access is disabled (ADMIN_PASSWORD not set)." },
      { status: 503 }
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }
  const { password } = (body ?? {}) as Record<string, unknown>;
  if (typeof password !== "string") {
    return NextResponse.json({ ok: false, error: "Password required." }, { status: 400 });
  }
  const provided = createHash("sha256")
    .update(`${password}::kyk-admin-v1`)
    .digest("hex");
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("kyk_admin", expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}
