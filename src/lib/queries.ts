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
import type { VerificationTier } from "./meta";
import {
  canonicalDisplayName,
  canonicalSlug,
  mergeAffiliations,
  personIdentityKey,
  shortSlug,
} from "./identity";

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
  const disputed = track.filter((t) => t.verificationStatus === "Disputed").length;
  const activeCases = cases.filter((c) =>
    ["Active / Pending", "Appealed"].includes(c.status)
  ).length;
  if (activeCases > 0 || disputed >= 2) return "caution";
  return "verified";
}

/** Identity key for a leader record (normalized name, honorifics stripped). */
export function leaderIdentityKey(leader: Pick<Leader, "fullName">): string {
  return personIdentityKey(leader.fullName);
}

/** Group leader records that describe the same person under different slugs. */
function groupLeadersByIdentity(rows: Leader[]): Map<string, Leader[]> {
  const groups = new Map<string, Leader[]>();
  for (const row of rows) {
    const key = leaderIdentityKey(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return groups;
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
  if (leaders.length <= 1) return leaders[0];
  return [...leaders].sort(
    (a, b) => leaderScore(b) - leaderScore(a) || a.slug.localeCompare(b.slug)
  )[0];
}

/**
 * Collapse every record describing the same person into one view. The primary
 * record supplies the slug/IDs; secondary records still contribute their
 * party/movement affiliations, a real county seat, an active 2027 bid and a
 * richer bio instead of being dropped as a duplicate card.
 */
export function mergeLeaderIdentities(leaders: Leader[]): Leader {
  if (leaders.length <= 1) return leaders[0];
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

  return {
    ...primary,
    fullName: canonicalDisplayName(primary.fullName),
    partyOrMovement: mergeAffiliations(leaders.map((l) => l.partyOrMovement)),
    bioSummary: richestBio.bioSummary || primary.bioSummary,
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
  };
}

export async function getLeaderDirectory(): Promise<LeaderCardData[]> {
  const [allLeaders, allTrack, allCases, allRumours, allActivity] =
    await Promise.all([
      getDb().select().from(leaders),
      getDb().select().from(trackRecordItems),
      getDb().select().from(courtCases),
      getDb().select().from(rumoursClaims),
      getDb().select().from(dailyActivity).orderBy(desc(dailyActivity.activityDate)),
    ]);

  const cards: LeaderCardData[] = [];
  for (const group of groupLeadersByIdentity(allLeaders).values()) {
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

/** Defensive canonical-identity de-duplication for already-merged directories. */
export function dedupeLeaderCards(cards: LeaderCardData[]): LeaderCardData[] {
  const seen = new Set<string>();
  return cards.filter((card) => {
    const key = leaderIdentityKey(card.leader);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
  const allLeaders = await getDb().select().from(leaders);
  const group = [...groupLeadersByIdentity(allLeaders).values()].find((g) =>
    g.some((l) => l.slug === slug)
  );
  if (!group) return null;

  const leader = mergeLeaderIdentities(group);
  const ids = group.map((l) => l.id);
  const slugs = group.map((l) => l.slug);

  const [track, cases, activities, rumours, events] = await Promise.all([
    getDb()
      .select()
      .from(trackRecordItems)
      .where(inArray(trackRecordItems.leaderId, ids))
      .orderBy(desc(trackRecordItems.itemDate)),
    getDb()
      .select()
      .from(courtCases)
      .where(inArray(courtCases.leaderId, ids))
      .orderBy(desc(courtCases.lastUpdated)),
    getDb()
      .select()
      .from(dailyActivity)
      .where(inArray(dailyActivity.leaderId, ids))
      .orderBy(desc(dailyActivity.activityDate)),
    getDb()
      .select()
      .from(rumoursClaims)
      .where(inArray(rumoursClaims.leaderId, ids))
      .orderBy(desc(rumoursClaims.dateSpotted)),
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
  ]);

  return {
    leader,
    tier: tierFor(track, cases),
    track,
    cases,
    activities,
    rumours,
    campaignEvents: events,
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
  const rows = await getDb().select().from(leaders);
  return [...groupLeadersByIdentity(rows).values()].map((group) => {
    const primary = choosePrimaryLeader(group);
    return {
      id: primary.id,
      slug: primary.slug,
      fullName: canonicalDisplayName(primary.fullName),
    };
  });
}

export async function getFilterOptions() {
  const rows = await getDb().select().from(leaders);
  const parties = [...groupLeadersByIdentity(rows).values()]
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
  if (f.county && area.county !== f.county) return false;
  if (f.constituency && area.constituency !== f.constituency) return false;
  if (f.ward && area.ward !== f.ward) return false;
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
    getDb().select().from(leaders),
    getDb().select().from(trackRecordItems),
    getDb().select().from(courtCases),
    getDb().select().from(dailyActivity),
    getDb().select().from(rumoursClaims),
  ]);
  const sourceCount =
    t.length + c.length + a.length + r.length;
  return {
    leaderCount: groupLeadersByIdentity(l).size,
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
  if (slugs.length === 0) return [];
  const allLeaders = await getDb().select().from(leaders);
  const groups = groupLeadersByIdentity(allLeaders);
  const bySlug = new Map(allLeaders.map((l) => [l.slug, l]));

  // Resolve each requested slug to its identity group's primary record and
  // de-duplicate, so comparing a person under two slugs yields one column.
  const requested: Leader[] = [];
  const seenKeys = new Set<string>();
  for (const slug of slugs) {
    const leader = bySlug.get(slug);
    if (!leader) continue;
    const key = leaderIdentityKey(leader);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    requested.push(choosePrimaryLeader(groups.get(key) ?? [leader]));
  }
  if (requested.length === 0) return [];

  const memberIds = new Map<Leader, number[]>();
  for (const leader of requested) {
    const key = leaderIdentityKey(leader);
    memberIds.set(leader, (groups.get(key) ?? [leader]).map((l) => l.id));
  }
  const allIds = [
    ...new Set(requested.flatMap((leader) => memberIds.get(leader) ?? [leader.id])),
  ];

  const [allTrack, allCases, allActivity] = await Promise.all([
    getDb().select().from(trackRecordItems).where(
      inArray(trackRecordItems.leaderId, allIds)
    ),
    getDb().select().from(courtCases).where(
      inArray(courtCases.leaderId, allIds)
    ),
    getDb().select().from(dailyActivity)
      .where(inArray(dailyActivity.leaderId, allIds))
      .orderBy(desc(dailyActivity.activityDate)),
  ]);

  return requested.map((leader) => {
    const ids = new Set(memberIds.get(leader) ?? [leader.id]);
    const track = allTrack.filter((t) => ids.has(t.leaderId));
    const cases = allCases.filter((c) => ids.has(c.leaderId));
    return {
      leader,
      tier: tierFor(track, cases),
      track,
      cases,
      activities: allActivity.filter((a) => ids.has(a.leaderId)),
    };
  });
}
