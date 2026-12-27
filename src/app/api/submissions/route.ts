import { getDb } from "@/db";
import { leaders, publicSubmissions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

const SUBMISSION_TYPES = new Set([
  "Daily Update",
  "Court Update",
  "Rumour Report",
  "Correction / Right of Reply",
]);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const { leaderId, submissionType, details, evidenceUrl } = (body ?? {}) as Record<string, unknown>;

  if (typeof leaderId !== "number" || !Number.isInteger(leaderId)) {
    return NextResponse.json({ ok: false, error: "A valid leader must be selected." }, { status: 400 });
  }
  if (typeof submissionType !== "string" || !SUBMISSION_TYPES.has(submissionType)) {
    return NextResponse.json({ ok: false, error: "Invalid submission type." }, { status: 400 });
  }
  if (typeof details !== "string" || details.trim().length < 20) {
    return NextResponse.json(
      { ok: false, error: "Details must be at least 20 characters." },
      { status: 400 }
    );
  }
  if (details.trim().length > 5000) {
    return NextResponse.json(
      { ok: false, error: "Details must be under 5,000 characters." },
      { status: 400 }
    );
  }
  if (typeof evidenceUrl !== "string" || !/^https?:\/\/.+\..+/i.test(evidenceUrl.trim())) {
    return NextResponse.json(
      { ok: false, error: "A valid http(s) evidence URL is mandatory." },
      { status: 400 }
    );
  }

  const [leader] = await getDb().select({ id: leaders.id }).from(leaders).where(eq(leaders.id, leaderId)).limit(1);
  if (!leader) {
    return NextResponse.json({ ok: false, error: "Unknown leader." }, { status: 400 });
  }

  const [inserted] = await getDb()
    .insert(publicSubmissions)
    .values({
      leaderId,
      submissionType,
      details: details.trim(),
      evidenceUrl: evidenceUrl.trim(),
      reviewed: false,
      reviewDecision: "",
    })
    .returning({ id: publicSubmissions.id });

  return NextResponse.json({ ok: true, id: inserted.id }, { status: 201 });
}
