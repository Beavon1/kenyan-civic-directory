import { getDb } from "@/db";
import { dailyActivity, leaders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";

const ACTIVITY_TYPES = new Set([
  "Speech",
  "Rally",
  "Parliament / Official Action",
  "Media Interview",
]);

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "Unauthorised." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }
  const b = (body ?? {}) as Record<string, unknown>;
  const {
    leaderId,
    activityDate,
    activityType,
    location,
    headline,
    keyQuotesOrSummary,
    sourceName,
    sourceUrl,
  } = b;

  if (typeof leaderId !== "number" || !Number.isInteger(leaderId))
    return NextResponse.json({ ok: false, error: "Leader required." }, { status: 400 });
  if (typeof activityDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(activityDate))
    return NextResponse.json({ ok: false, error: "Date must be YYYY-MM-DD." }, { status: 400 });
  if (typeof activityType !== "string" || !ACTIVITY_TYPES.has(activityType))
    return NextResponse.json({ ok: false, error: "Invalid activity type." }, { status: 400 });
  for (const [k, v] of Object.entries({ location, headline, keyQuotesOrSummary, sourceName })) {
    if (typeof v !== "string" || v.trim().length < 3)
      return NextResponse.json({ ok: false, error: `Field ${k} is too short.` }, { status: 400 });
  }
  if (typeof sourceUrl !== "string" || !/^https?:\/\/.+\..+/i.test(sourceUrl.trim()))
    return NextResponse.json({ ok: false, error: "A valid source URL is mandatory." }, { status: 400 });

  const [leader] = await getDb().select({ id: leaders.id }).from(leaders).where(eq(leaders.id, leaderId)).limit(1);
  if (!leader) return NextResponse.json({ ok: false, error: "Unknown leader." }, { status: 400 });

  const [inserted] = await getDb()
    .insert(dailyActivity)
    .values({
      leaderId,
      activityDate,
      activityType,
      location: (location as string).trim(),
      headline: (headline as string).trim(),
      keyQuotesOrSummary: (keyQuotesOrSummary as string).trim(),
      sourceName: (sourceName as string).trim(),
      sourceUrl: (sourceUrl as string).trim(),
    })
    .returning({ id: dailyActivity.id });

  return NextResponse.json({ ok: true, id: inserted.id }, { status: 201 });
}
