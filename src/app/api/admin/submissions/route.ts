import { getDb } from "@/db";
import { publicSubmissions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";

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
  const { id, action } = (body ?? {}) as Record<string, unknown>;
  if (typeof id !== "number" || !Number.isInteger(id)) {
    return NextResponse.json({ ok: false, error: "Invalid submission id." }, { status: 400 });
  }
  if (action !== "approve" && action !== "reject") {
    return NextResponse.json({ ok: false, error: "Action must be approve or reject." }, { status: 400 });
  }
  await getDb()
    .update(publicSubmissions)
    .set({ reviewed: true, reviewDecision: action })
    .where(eq(publicSubmissions.id, id));
  return NextResponse.json({ ok: true });
}
