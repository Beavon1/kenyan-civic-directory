import { getDb } from "@/db";
import {
  leaders,
  trackRecordItems,
  courtCases,
  dailyActivity,
  rumoursClaims,
  publicSubmissions,
  campaignEvents,
  type CampaignEvent,
  type Leader,
  type TrackRecordItem,
  type CourtCase,
  type DailyActivity,
  type RumourClaim,
} from "@/db/schema";
import { and, desc, eq, inArray } from "drizzle-orm";
import { dbDateString, parseDbDate, type VerificationTier } from "./meta";
import {
  canonicalDisplayName,
  canonicalSlug,
  fixKnownNameSpellings,
  groupByPersonIdentity,
  mergeAffiliations,
  personIdentityKey,
  sameIdentityKey,
  shortSlug,
} from "./identity";
import type { ElectoralArea } from "@/db/schema";

export interface LeaderCardData {
  leader: Leader;
  tier: VerificationTier;
  verifiedCount: number;
  disputedCount: number;
  activeCaseCount: number;
  rumourCount: number;
  latestActivity: DailyActivity | null;
}

export function tierFor(
  track: Pick<TrackRecordItem, "verificationStatus">[],
  cases: Pick<CourtCase, "status">[]
): VerificationTier {
  const disputed = (Array.isArray(track) ? track : []).filter(
    (t) => t?.verificationStatus === "Disputed"
  ).length;
  const activeCases = (Array.isArray(cases) ? cases : []).filter((c) =>
    ["Active / Pending", "Appealed"].includes(c?.status)
  ).length;
  if (activeCases > 0 || disputed >= 2) return "caution";
  return "verified";
}

/* ── Row normalisation ───────────────────────────────────────────────────
 * Rows coming back from a deployed DB are not always shaped like the Drizzle
 * schema: older schemas lack the photo_* columns entirely, aspirant rows can
 * carry NULL bio_summary, and jsonb columns can hold JSON null (or a raw JSON
 * string) instead of an array/object. Normalising every row at the query
 * boundary means SSR code can trust the Leader/TrackRecordItem shapes and a
 * missing/unseeded relation degrades to empty defaults (monogram photo, no
 * events) instead of a 500.
 */
function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (value == null) return fallback;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}

function asNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => asString(v)).filter(Boolean);
  }
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) return asStringArray(parsed);
    } catch {
      /* not JSON — treat the raw string as a single entry below */
    }
    return value.trim() ? [value] : [];
  }
  return [];
}

function asArea(value: unknown): ElectoralArea {
  const empty: ElectoralArea = { country: "Kenya", county: "", constituency: "", ward: "" };
  let obj: unknown = value;
  if (typeof value === "string") {
    try {
      obj = JSON.parse(value);
    } catch {
      return empty;
    }
  }
  if (!obj || typeof obj !== "object") return empty;
  const o = obj as Record<string, unknown>;
  return {
    country: asString(o.country, "Kenya") || "Kenya",
    county: asString(o.county),
    constituency: asString(o.constituency),
    ward: asString(o.ward),
  };
}

function asCareerTimeline(value: unknown): { role: string; years: string }[] {
  let arr: unknown = value;
  if (typeof value === "string") {
    try {
      arr = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({ role: asString(x.role), years: asString(x.years) }))
    .filter((x) => x.role || x.years);
}

function normalizeLeader(raw: unknown): Leader {
  const r = (raw ?? {}) as Record<string, unknown>;
  const photoVerifiedAt =
    r.photoVerifiedAt instanceof Date || typeof r.photoVerifiedAt === "string"
      ? (r.photoVerifiedAt as Date)
      : null;
  return {
    id: asNumber(r.id),
    slug: asString(r.slug),
    fullName: asString(r.fullName),
    photoUrl: asString(r.photoUrl),
    photoSource: asString(r.photoSource, "none") || "none",
    photoCredit: asString(r.photoCredit),
    photoVerifiedAt,
    photoStatus: asString(r.photoStatus, "none") || "none",
    officeStatus: asString(r.officeStatus, "no_current_seat") || "no_current_seat",
    aspirant2027: !!r.aspirant2027,
    seatLevel: asString(r.seatLevel),
    currentRoleStatus: asString(r.currentRoleStatus),
    currentPositionTitle:
      asString(r.currentPositionTitle, "None (Private Citizen)") || "None (Private Citizen)",
    currentElectoralArea: asArea(r.currentElectoralArea),
    vyingSeatLevel:
      asString(r.vyingSeatLevel, "Not Vying / Unconfirmed") || "Not Vying / Unconfirmed",
    vyingElectoralArea: asArea(r.vyingElectoralArea),
    iebcClearanceStatus:
      asString(r.iebcClearanceStatus, "Aspirant (Pre-Nomination)") ||
      "Aspirant (Pre-Nomination)",
    partyOrMovement: asString(r.partyOrMovement),
    bidStatus: asString(r.bidStatus),
    bioSummary: asString(r.bioSummary),
    education: asStringArray(r.education),
    careerTimeline: asCareerTimeline(r.careerTimeline),
    lastVerifiedDate: dbDateString(r.lastVerifiedDate),
    createdAt: parseDbDate(r.createdAt) ?? new Date(0),
  };
}

function objectRows(rows: unknown): Record<string, unknown>[] {
  if (!Array.isArray(rows)) return [];
  return rows.filter(
    (row): row is Record<string, unknown> => !!row && typeof row === "object"
  );
}

function normalizeTrackRows(rows: unknown): TrackRecordItem[] {
  return objectRows(rows).map((r) => ({
    id: asNumber(r.id),
    leaderId: asNumber(r.leaderId),
    type: asString(r.type),
    title: asString(r.title),
    summary: asString(r.summary),
    sourceName: asString(r.sourceName),
    sourceUrl: asString(r.sourceUrl),
    itemDate: dbDateString(r.itemDate),
    verificationStatus: asString(r.verificationStatus),
  }));
}

function normalizeCaseRows(rows: unknown): CourtCase[] {
  return objectRows(rows).map((r) => ({
    id: asNumber(r.id),
    leaderId: asNumber(r.leaderId),
    caseTitle: asString(r.caseTitle),
    courtName: asString(r.courtName),
    caseNumber: asString(r.caseNumber),
    summary: asString(r.summary),
    status: asString(r.status),
    lastUpdated: dbDateString(r.lastUpdated),
    sourceUrl: asString(r.sourceUrl),
  }));
}

function normalizeActivityRows(rows: unknown): DailyActivity[] {
  return objectRows(rows).map((r) => ({
    id: asNumber(r.id),
    leaderId: asNumber(r.leaderId),
    activityDate: dbDateString(r.activityDate),
    activityType: asString(r.activityType),
    location: asString(r.location),
    headline: asString(r.headline),
    keyQuotesOrSummary: asString(r.keyQuotesOrSummary),
    sourceName: asString(r.sourceName),
    sourceUrl: asString(r.sourceUrl),
  }));
}

function normalizeRumourRows(rows: unknown): RumourClaim[] {
  return objectRows(rows).map((r) => ({
    id: asNumber(r.id),
    leaderId: asNumber(r.leaderId),
    dateSpotted: dbDateString(r.dateSpotted),
    claimText: asString(r.claimText),
    status: asString(r.status),
    factCheckNote: asString(r.factCheckNote),
    sourceUrl: asString(r.sourceUrl),
  }));
}

function normalizeEventRows(rows: unknown): CampaignEvent[] {
  return objectRows(rows).map((r) => ({
    id: asNumber(r.id),
    leaderSlug: asString(r.leaderSlug),
    title: asString(r.title),
    eventType: asString(r.eventType),
    eventDate: dbDateString(r.eventDate),
    status: asString(r.status),
    countyCode: asString(r.countyCode),
    venue: asString(r.venue),
    summary: asString(r.summary),
    sourceUrl: asString(r.sourceUrl),
    verificationStatus: asString(r.verificationStatus),
    createdAt: parseDbDate(r.createdAt) ?? new Date(0),
  }));
}

/**
 * Run a secondary/relation query, falling back to `fallback` on any error
 * (missing table, unseeded schema, …) instead of failing the whole route.
 */
async function safeQuery<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (err) {
    console.error(`[queries] ${label} failed; using empty fallback`, err);
    return fallback;
  }
}

/**
 * Load every leader row, normalised. The full Drizzle select() expands every
 * schema column — including the photo_* columns added after some deployed
 * DBs were created — so on an older schema the first query fails with
 * "column does not exist" and takes down every leader route. Retry with an
 * explicit column list excluding photo_* (monogram fallback fields) before
 * giving up.
 */
async function fetchAllLeaders(): Promise<Leader[]> {
  try {
    const rows = await getDb().select().from(leaders);
    return rows.map((r) => normalizeLeader(r));
  } catch (err) {
    console.error(
      "[queries] leaders select failed; retrying without photo_* columns (older deployed schema?)",
      err
    );
    const rows = await getDb()
      .select({
        id: leaders.id,
        slug: leaders.slug,
        fullName: leaders.fullName,
        officeStatus: leaders.officeStatus,
        aspirant2027: leaders.aspirant2027,
        seatLevel: leaders.seatLevel,
        currentRoleStatus: leaders.currentRoleStatus,
        currentPositionTitle: leaders.currentPositionTitle,
        currentElectoralArea: leaders.currentElectoralArea,
        vyingSeatLevel: leaders.vyingSeatLevel,
        vyingElectoralArea: leaders.vyingElectoralArea,
        iebcClearanceStatus: leaders.iebcClearanceStatus,
        partyOrMovement: leaders.partyOrMovement,
        bidStatus: leaders.bidStatus,
        bioSummary: leaders.bioSummary,
        education: leaders.education,
        careerTimeline: leaders.careerTimeline,
        lastVerifiedDate: leaders.lastVerifiedDate,
        createdAt: leaders.createdAt,
      })
      .from(leaders);
    return rows.map((r) =>
      normalizeLeader({
        ...r,
        photoUrl: "",
        photoSource: "none",
        photoCredit: "",
        photoVerifiedAt: null,
        photoStatus: "none",
      })
    );
  }
}

/** Identity key for a leader record (normalized name, honorifics stripped). */
export function leaderIdentityKey(leader: Pick<Leader, "fullName">): string {
  return personIdentityKey(leader.fullName);
}

/** Group leader records that describe the same person under different slugs. */
function groupLeadersByIdentity(rows: Leader[]): Leader[][] {
  return groupByPersonIdentity(rows.filter(Boolean), (l) => l.fullName ?? "");
}

/**
 * Resolve a URL slug to its identity group: exact slug match first, then —
 * only when unambiguous — the canonical short/full slug derived from the
 * person's name (so /leaders/edwin-sifuna works when the stored slug is
 * ke-047-senator-nairobi-edwin-watenya-sifuna). Returns null when nothing
 * matches, which callers turn into a clean notFound().
 */
function resolveGroupForSlug(groups: Leader[][], slug: string): Leader[] | null {
  const clean = (slug ?? "").trim();
  if (!clean) return null;
  const exact = groups.find((g) => g.some((l) => l.slug === clean));
  if (exact) return exact;
  const aliasMatches = groups.filter((g) =>
    g.some((l) => clean === shortSlug(l.fullName) || clean === canonicalSlug(l.fullName))
  );
  return aliasMatches.length === 1 ? aliasMatches[0] : null;
}

function isNationalArea(area: Leader["currentElectoralArea"]): boolean {
  return !area?.county || area.county === "National";
}

/**
 * Rank records so the best representative of a person wins: the canonical
 * short slug first, then a real county seat over a national placeholder, then
 * an active 2027 bid, then the richest bio.
 */
function leaderScore(leader: Leader): number {
  const name = leader.fullName ?? "";
  let score = 0;
  if (leader.slug === shortSlug(name)) score += 100;
  if (leader.slug === canonicalSlug(name)) score += 50;
  if (!isNationalArea(leader.currentElectoralArea)) score += 20;
  if (leader.officeStatus === "incumbent") score += 10;
  if (leader.aspirant2027) score += 5;
  if (leader.vyingSeatLevel !== "Not Vying / Unconfirmed") score += 3;
  score += Math.min(leader.bioSummary?.length ?? 0, 200) / 200;
  return score;
}

export function choosePrimaryLeader(leaders: Leader[]): Leader {
  if (!leaders || leaders.length <= 1) return leaders?.[0];
  return [...leaders].sort(
    (a, b) =>
      leaderScore(b) - leaderScore(a) ||
      (a.slug ?? "").localeCompare(b.slug ?? "")
  )[0];
}

/**
 * Collapse every record describing the same person into one view. The primary
 * record supplies the slug/IDs; secondary records still contribute their
 * party/movement affiliations, a real county seat, an active 2027 bid and a
 * richer bio instead of being dropped as a duplicate card.
 */
export function mergeLeaderIdentities(leadersIn: Leader[]): Leader {
  const leaders = (Array.isArray(leadersIn) ? leadersIn : [])
    .filter(Boolean)
    .map((l) => normalizeLeader(l));
  if (leaders.length === 0) return normalizeLeader({});
  if (leaders.length === 1) {
    // Keep the record's own display name (honorifics included), but fold any
    // known misspelling so a lone typo'd row still displays correctly.
    return normalizeLeader({
      ...leaders[0],
      fullName: fixKnownNameSpellings(leaders[0].fullName),
    });
  }
  const primary = choosePrimaryLeader(leaders);
  const current = [...leaders].sort(
    (a, b) =>
      Number(!isNationalArea(b.currentElectoralArea)) -
        Number(!isNationalArea(a.currentElectoralArea)) ||
      leaderScore(b) - leaderScore(a)
  )[0];
  const vying = [...leaders].sort(
    (a, b) =>
      Number(b.vyingSeatLevel !== "Not Vying / Unconfirmed") -
        Number(a.vyingSeatLevel !== "Not Vying / Unconfirmed") ||
      Number(b.aspirant2027 ?? false) - Number(a.aspirant2027 ?? false) ||
      leaderScore(b) - leaderScore(a)
  )[0];
  const richestBio = [...leaders].sort(
    (a, b) => (b.bioSummary?.length ?? 0) - (a.bioSummary?.length ?? 0)
  )[0];

  // A verified photo on ANY record wins over the primary's (possibly absent)
  // photo fields, so merging never drops the only verified portrait.
  const verifiedPhoto = [...leaders]
    .sort((a, b) => leaderScore(b) - leaderScore(a))
    .find(
      (l) => l.photoUrl && (l.photoVerifiedAt || l.photoStatus === "verified")
    );
  const education = [...new Set(leaders.flatMap((l) => l.education ?? []))];
  const careerSeen = new Set<string>();
  const careerTimeline: Leader["careerTimeline"] = [];
  for (const item of leaders.flatMap((l) => l.careerTimeline ?? [])) {
    const key = `${item.role}|${item.years}`;
    if (careerSeen.has(key)) continue;
    careerSeen.add(key);
    careerTimeline.push(item);
  }
  const verifiedDates = leaders
    .map((l) => l.lastVerifiedDate)
    .filter(Boolean)
    .sort();
  // Display the fullest name form in the group (e.g. "Edwin Watenya Sifuna"
  // over the legacy short form "Edwin Sifuna"), even when a short-name record
  // supplied the primary slug.
  const fullestName = [...leaders].sort(
    (a, b) =>
      canonicalDisplayName(b.fullName).length -
        canonicalDisplayName(a.fullName).length ||
      leaderScore(b) - leaderScore(a)
  )[0];

  return normalizeLeader({
    ...primary,
    fullName: canonicalDisplayName(fullestName.fullName),
    partyOrMovement: mergeAffiliations(leaders.map((l) => l.partyOrMovement)),
    bioSummary: richestBio.bioSummary || primary.bioSummary,
    photoUrl: verifiedPhoto?.photoUrl ?? primary.photoUrl,
    photoSource: verifiedPhoto?.photoSource ?? primary.photoSource,
    photoCredit: verifiedPhoto?.photoCredit ?? primary.photoCredit,
    photoVerifiedAt: verifiedPhoto?.photoVerifiedAt ?? primary.photoVerifiedAt,
    photoStatus: verifiedPhoto?.photoStatus ?? primary.photoStatus,
    officeStatus: leaders.some((l) => l.officeStatus === "incumbent")
      ? "incumbent"
      : primary.officeStatus,
    aspirant2027:
      leaders.some((l) => l.aspirant2027) || primary.aspirant2027,
    seatLevel: current.seatLevel || primary.seatLevel,
    currentRoleStatus: current.currentRoleStatus || primary.currentRoleStatus,
    currentPositionTitle: current.currentPositionTitle || primary.currentPositionTitle,
    currentElectoralArea: current.currentElectoralArea ?? primary.currentElectoralArea,
    vyingSeatLevel: vying.vyingSeatLevel || primary.vyingSeatLevel,
    vyingElectoralArea: vying.vyingElectoralArea ?? primary.vyingElectoralArea,
    iebcClearanceStatus: vying.iebcClearanceStatus || primary.iebcClearanceStatus,
    bidStatus: vying.bidStatus || primary.bidStatus,
    education,
    careerTimeline,
    lastVerifiedDate:
      verifiedDates[verifiedDates.length - 1] || primary.lastVerifiedDate,
  });
}

export async function getLeaderDirectory(): Promise<LeaderCardData[]> {
  // Leaders are the primary query (with the photo_*-less schema fallback);
  // every relation is loaded independently so a missing/unseeded table
  // degrades its counts to zero instead of failing the whole directory.
  const [allLeaders, trackRows, caseRows, rumourRows, activityRows] =
    await Promise.all([
      fetchAllLeaders(),
      safeQuery("track_record_items", () => getDb().select().from(trackRecordItems), []),
      safeQuery("court_cases", () => getDb().select().from(courtCases), []),
      safeQuery("rumours_claims", () => getDb().select().from(rumoursClaims), []),
      safeQuery(
        "daily_activity",
        () =>
          getDb()
            .select()
            .from(dailyActivity)
            .orderBy(desc(dailyActivity.activityDate)),
        []
      ),
    ]);
  const allTrack = normalizeTrackRows(trackRows);
  const allCases = normalizeCaseRows(caseRows);
  const allRumours = normalizeRumourRows(rumourRows);
  const allActivity = normalizeActivityRows(activityRows);

  const cards: LeaderCardData[] = [];
  for (const group of groupLeadersByIdentity(allLeaders)) {
    const leader = mergeLeaderIdentities(group);
    const ids = new Set(group.map((l) => l.id));
    const track = allTrack.filter((t) => ids.has(t.leaderId));
    const cases = allCases.filter((c) => ids.has(c.leaderId));
    const rumours = allRumours.filter((r) => ids.has(r.leaderId));
    const latest = allActivity.find((a) => ids.has(a.leaderId)) ?? null;
    cards.push({
      leader,
      tier: tierFor(track, cases),
      verifiedCount: track.filter((t) => t.verificationStatus === "Verified").length,
      disputedCount: track.filter((t) => t.verificationStatus === "Disputed").length,
      activeCaseCount: cases.filter((c) =>
        ["Active / Pending", "Appealed"].includes(c.status)
      ).length,
      rumourCount: rumours.length,
      latestActivity: latest,
    });
  }

  return cards.sort((a, b) => {
    const order = ["Declared", "Incumbent", "Exploring"];
    return order.indexOf(a.leader.bidStatus) - order.indexOf(b.leader.bidStatus);
  });
}

/**
 * Defensive canonical-identity de-duplication for already-merged directories.
 * Duplicate cards for the same person (exact key, known-misspelling variant,
 * or short/long name form) are MERGED rather than dropped: affiliations and
 * photo/education/career fields union via mergeLeaderIdentities, the
 * verified/disputed/active-case/rumour counts sum, and the latest activity
 * wins — so badges and counts stay accurate for cross-listed people such as
 * Edwin Sifuna (ke-000-asp-edwin-sifuna / ke-047-senator-nairobi-…).
 */
export function dedupeLeaderCards(cards: LeaderCardData[]): LeaderCardData[] {
  const out: LeaderCardData[] = [];
  for (const card of Array.isArray(cards) ? cards : []) {
    if (!card?.leader) continue;
    const key = leaderIdentityKey(card.leader);
    const idx = out.findIndex((existing) =>
      sameIdentityKey(leaderIdentityKey(existing.leader), key)
    );
    if (idx === -1) {
      out.push({ ...card, leader: normalizeLeader(card.leader) });
      continue;
    }
    const existing = out[idx];
    // Same underlying record passed twice (same leader id): the counts
    // describe the same items, so keep the max instead of double-counting.
    // Distinct records of the same person carry disjoint items, so sum.
    const sameRecord = existing.leader.id != null && existing.leader.id === card.leader.id;
    const combine = (a: number | undefined, b: number | undefined) =>
      sameRecord ? Math.max(a ?? 0, b ?? 0) : (a ?? 0) + (b ?? 0);
    const verifiedCount = combine(existing.verifiedCount, card.verifiedCount);
    const disputedCount = combine(existing.disputedCount, card.disputedCount);
    const activeCaseCount = combine(existing.activeCaseCount, card.activeCaseCount);
    const rumourCount = combine(existing.rumourCount, card.rumourCount);
    const latestActivity = [existing.latestActivity, card.latestActivity]
      .filter(Boolean)
      .sort(
        (a, b) =>
          dbDateString(b!.activityDate).localeCompare(dbDateString(a!.activityDate))
      )[0] ?? null;
    out[idx] = {
      leader: mergeLeaderIdentities([existing.leader, card.leader]),
      // tierFor() derives purely from these two signals, so recompute them
      // from the combined counts (a caution signal on either card sticks).
      tier:
        activeCaseCount > 0 ||
        disputedCount >= 2 ||
        existing.tier === "caution" ||
        card.tier === "caution"
          ? "caution"
          : "verified",
      verifiedCount,
      disputedCount,
      activeCaseCount,
      rumourCount,
      latestActivity: latestActivity ? normalizeActivityRows([latestActivity])[0] : null,
    };
  }
  return out;
}

export interface LeaderDetail {
  leader: Leader;
  tier: VerificationTier;
  track: TrackRecordItem[];
  cases: CourtCase[];
  activities: DailyActivity[];
  rumours: RumourClaim[];
  campaignEvents: CampaignEvent[];
}

export async function getLeaderDetail(slug: string): Promise<LeaderDetail | null> {
  const cleanSlug = (slug ?? "").trim();
  if (!cleanSlug) return null;

  const allLeaders = await fetchAllLeaders();
  const group = resolveGroupForSlug(groupLeadersByIdentity(allLeaders), cleanSlug);
  if (!group) return null;

  const leader = mergeLeaderIdentities(group);
  const ids = group.map((l) => l.id).filter((id) => Number.isFinite(id));
  const slugs = group.map((l) => l.slug).filter(Boolean);

  // Secondary relations are loaded independently with empty fallbacks: a
  // missing/unseeded table (e.g. campaign_events on a DB created before that
  // table existed) must never 500 the profile route — the tab simply renders
  // its empty state. Track-record items are gathered across EVERY record in
  // the identity group, so merging never drops secondary-record items.
  const [trackRows, caseRows, activityRows, rumourRows, eventRows] =
    await Promise.all([
      safeQuery(
        "track_record_items",
        () =>
          getDb()
            .select()
            .from(trackRecordItems)
            .where(inArray(trackRecordItems.leaderId, ids))
            .orderBy(desc(trackRecordItems.itemDate)),
        []
      ),
      safeQuery(
        "court_cases",
        () =>
          getDb()
            .select()
            .from(courtCases)
            .where(inArray(courtCases.leaderId, ids))
            .orderBy(desc(courtCases.lastUpdated)),
        []
      ),
      safeQuery(
        "daily_activity",
        () =>
          getDb()
            .select()
            .from(dailyActivity)
            .where(inArray(dailyActivity.leaderId, ids))
            .orderBy(desc(dailyActivity.activityDate)),
        []
      ),
      safeQuery(
        "rumours_claims",
        () =>
          getDb()
            .select()
            .from(rumoursClaims)
            .where(inArray(rumoursClaims.leaderId, ids))
            .orderBy(desc(rumoursClaims.dateSpotted)),
        []
      ),
      safeQuery(
        "campaign_events",
        () =>
          getDb()
            .select()
            .from(campaignEvents)
            .where(
              and(
                inArray(campaignEvents.leaderSlug, slugs),
                eq(campaignEvents.verificationStatus, "verified")
              )
            )
            .orderBy(desc(campaignEvents.eventDate)),
        []
      ),
    ]);

  const track = normalizeTrackRows(trackRows);
  const cases = normalizeCaseRows(caseRows);
  return {
    leader,
    tier: tierFor(track, cases),
    track,
    cases,
    activities: normalizeActivityRows(activityRows),
    rumours: normalizeRumourRows(rumourRows),
    campaignEvents: normalizeEventRows(eventRows),
  };
}

export interface ActivityWithLeader {
  activity: DailyActivity;
  leader: Pick<Leader, "id" | "slug" | "fullName" | "partyOrMovement">;
}

export async function getRecentActivity(limit = 30): Promise<ActivityWithLeader[]> {
  const rows = await getDb()
    .select({ activity: dailyActivity, leader: leaders })
    .from(dailyActivity)
    .innerJoin(leaders, eq(dailyActivity.leaderId, leaders.id))
    .orderBy(desc(dailyActivity.activityDate))
    .limit(limit);
  return rows.map((r) => ({
    activity: r.activity,
    leader: {
      id: r.leader.id,
      slug: r.leader.slug,
      fullName: r.leader.fullName,
      partyOrMovement: r.leader.partyOrMovement,
    },
  }));
}

export async function getAllActivity(): Promise<ActivityWithLeader[]> {
  const rows = await getDb()
    .select({ activity: dailyActivity, leader: leaders })
    .from(dailyActivity)
    .innerJoin(leaders, eq(dailyActivity.leaderId, leaders.id))
    .orderBy(desc(dailyActivity.activityDate));
  return rows.map((r) => ({
    activity: r.activity,
    leader: {
      id: r.leader.id,
      slug: r.leader.slug,
      fullName: r.leader.fullName,
      partyOrMovement: r.leader.partyOrMovement,
    },
  }));
}

export async function getLeaderOptions() {
  const rows = await fetchAllLeaders();
  return groupLeadersByIdentity(rows).map((group) => {
    const primary = choosePrimaryLeader(group);
    return {
      id: primary.id,
      slug: primary.slug,
      fullName: canonicalDisplayName(primary.fullName),
    };
  });
}

export async function getFilterOptions() {
  const rows = await fetchAllLeaders();
  const parties = groupLeadersByIdentity(rows)
    .map((group) => mergeAffiliations(group.map((l) => l.partyOrMovement)))
    .filter(Boolean);
  return { parties: Array.from(new Set(parties)).sort() };
}

/** Pure directory-filtering helper shared by home, /leaders and the ballot. */
export interface DirectoryFilters {
  q?: string;
  seat?: string; // vying seat level
  status?: string; // "incumbents" | "aspirants"
  county?: string;
  constituency?: string;
  ward?: string;
  tier?: string;
}

export function areaMatches(
  area: { county?: string; constituency?: string; ward?: string },
  f: DirectoryFilters
): boolean {
  if (f.county && area?.county !== f.county) return false;
  if (f.constituency && area?.constituency !== f.constituency) return false;
  if (f.ward && area?.ward !== f.ward) return false;
  return true;
}

export function applyDirectoryFilters(
  directory: LeaderCardData[],
  f: DirectoryFilters
): LeaderCardData[] {
  return directory.filter((card) => {
    const { leader } = card;
    if (f.seat && leader.vyingSeatLevel !== f.seat) return false;
    if (f.status === "incumbents" || f.status === "Incumbent") {
      if (leader.officeStatus !== "incumbent" && leader.currentRoleStatus !== "Incumbent")
        return false;
    }
    if (f.status === "aspirants" || f.status === "Declared 2027 Aspirant") {
      if (!leader.aspirant2027 && leader.vyingSeatLevel === "Not Vying / Unconfirmed")
        return false;
    }
    if (f.tier === "verified" && card.tier !== "verified") return false;
    if (f.tier === "caution" && card.tier !== "caution") return false;
    if (f.county || f.constituency || f.ward) {
      const inCurrent = areaMatches(leader.currentElectoralArea, f);
      const inVying = areaMatches(leader.vyingElectoralArea, f);
      if (!inCurrent && !inVying) return false;
    }
    if (f.q) {
      const q = f.q.toLowerCase();
      const hay = [
        leader.fullName,
        leader.partyOrMovement,
        leader.bioSummary,
        leader.currentPositionTitle,
        leader.seatLevel,
        leader.vyingSeatLevel,
        leader.currentElectoralArea?.county,
        leader.currentElectoralArea?.constituency,
        leader.currentElectoralArea?.ward,
        leader.vyingElectoralArea?.county,
        leader.vyingElectoralArea?.constituency,
        leader.vyingElectoralArea?.ward,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getDirectoryStats() {
  const [l, t, c, a, r] = await Promise.all([
    fetchAllLeaders(),
    safeQuery("track_record_items", () => getDb().select().from(trackRecordItems), []),
    safeQuery("court_cases", () => getDb().select().from(courtCases), []),
    safeQuery("daily_activity", () => getDb().select().from(dailyActivity), []),
    safeQuery("rumours_claims", () => getDb().select().from(rumoursClaims), []),
  ]);
  const sourceCount = t.length + c.length + a.length + r.length;
  return {
    leaderCount: groupLeadersByIdentity(l).length,
    trackItems: t.length,
    cases: c.length,
    activities: a.length,
    rumours: r.length,
    sourcesCited: sourceCount,
  };
}

/* ── Admin ───────────────────────────────────────────────────────────── */
export async function getPendingSubmissions() {
  return getDb()
    .select({ submission: publicSubmissions, leader: leaders })
    .from(publicSubmissions)
    .innerJoin(leaders, eq(publicSubmissions.leaderId, leaders.id))
    .where(eq(publicSubmissions.reviewed, false))
    .orderBy(desc(publicSubmissions.createdAt));
}

export async function getAdminOverview() {
  const [subs, pending, acts] = await Promise.all([
    getDb().select().from(publicSubmissions),
    getDb().select().from(publicSubmissions).where(eq(publicSubmissions.reviewed, false)),
    getDb().select().from(dailyActivity),
  ]);
  return {
    totalSubmissions: subs.length,
    pendingSubmissions: pending.length,
    totalActivities: acts.length,
  };
}

export async function getAllCases() {
  return getDb()
    .select({ courtCase: courtCases, leader: leaders })
    .from(courtCases)
    .innerJoin(leaders, eq(courtCases.leaderId, leaders.id))
    .orderBy(desc(courtCases.lastUpdated));
}

export async function getLeadersForCompare(slugs: string[]) {
  if (!Array.isArray(slugs) || slugs.length === 0) return [];
  const allLeaders = await fetchAllLeaders();
  const groups = groupLeadersByIdentity(allLeaders);

  // Resolve each requested slug (exact or unambiguous name-derived alias) to
  // its identity group and de-duplicate by group, so comparing a person
  // under two slugs — e.g. ke-000-asp-edwin-sifuna and the Nairobi senator
  // slug — yields one merged column with every record's items attached.
  const requested: { leader: Leader; ids: number[] }[] = [];
  const seenGroups = new Set<Leader[]>();
  for (const slug of slugs) {
    const group = resolveGroupForSlug(groups, slug);
    if (!group || seenGroups.has(group)) continue;
    seenGroups.add(group);
    requested.push({
      leader: mergeLeaderIdentities(group),
      ids: group.map((l) => l.id),
    });
  }
  if (requested.length === 0) return [];

  const allIds = [...new Set(requested.flatMap((r) => r.ids))];
  const [trackRows, caseRows, activityRows] = await Promise.all([
    safeQuery(
      "track_record_items",
      () =>
        getDb()
          .select()
          .from(trackRecordItems)
          .where(inArray(trackRecordItems.leaderId, allIds)),
      []
    ),
    safeQuery(
      "court_cases",
      () =>
        getDb()
          .select()
          .from(courtCases)
          .where(inArray(courtCases.leaderId, allIds)),
      []
    ),
    safeQuery(
      "daily_activity",
      () =>
        getDb()
          .select()
          .from(dailyActivity)
          .where(inArray(dailyActivity.leaderId, allIds))
          .orderBy(desc(dailyActivity.activityDate)),
      []
    ),
  ]);
  const allTrack = normalizeTrackRows(trackRows);
  const allCases = normalizeCaseRows(caseRows);
  const allActivity = normalizeActivityRows(activityRows);

  return requested.map(({ leader, ids }) => {
    const idSet = new Set(ids);
    const track = allTrack.filter((t) => idSet.has(t.leaderId));
    const cases = allCases.filter((c) => idSet.has(c.leaderId));
    return {
      leader,
      tier: tierFor(track, cases),
      track,
      cases,
      activities: allActivity.filter((a) => idSet.has(a.leaderId)),
    };
  });
}
