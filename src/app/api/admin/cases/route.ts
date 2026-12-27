import { getDb } from "@/db";
import { courtCases } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";

const CASE_STATUSES = new Set([
  "Active / Pending",
  "Appealed",
  "Ruling Delivered",
  "Dismissed / Set Aside",
  "Unconfirmed Filing",
]);

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "Unauthorised." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }
  const { id, status } = (body ?? {}) as Record<string, unknown>;
  if (typeof id !== "number" || !Number.isInteger(id)) {
    return NextResponse.json({ ok: false, error: "Invalid case id." }, { status: 400 });
  }
  if (typeof status !== "string" || !CASE_STATUSES.has(status)) {
    return NextResponse.json({ ok: false, error: "Invalid case status." }, { status: 400 });
  }
  await getDb()
    .update(courtCases)
    .set({ status, lastUpdated: new Date().toISOString().slice(0, 10) })
    .where(eq(courtCases.id, id));
  return NextResponse.json({ ok: true });
}
