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

export async function getLeaderDirectory(): Promise<LeaderCardData[]> {
  const [allLeaders, allTrack, allCases, allRumours, allActivity] =
    await Promise.all([
      getDb().select().from(leaders),
      getDb().select().from(trackRecordItems),
      getDb().select().from(courtCases),
      getDb().select().from(rumoursClaims),
      getDb().select().from(dailyActivity).orderBy(desc(dailyActivity.activityDate)),
    ]);

  return allLeaders
    .map((leader) => {
      const track = allTrack.filter((t) => t.leaderId === leader.id);
      const cases = allCases.filter((c) => c.leaderId === leader.id);
      const rumours = allRumours.filter((r) => r.leaderId === leader.id);
      const latest = allActivity.find((a) => a.leaderId === leader.id) ?? null;
      return {
        leader,
        tier: tierFor(track, cases),
        verifiedCount: track.filter((t) => t.verificationStatus === "Verified").length,
        disputedCount: track.filter((t) => t.verificationStatus === "Disputed").length,
        activeCaseCount: cases.filter((c) =>
          ["Active / Pending", "Appealed"].includes(c.status)
        ).length,
        rumourCount: rumours.length,
        latestActivity: latest,
      };
    })
    .sort((a, b) => {
      const order = ["Declared", "Incumbent", "Exploring"];
      return order.indexOf(a.leader.bidStatus) - order.indexOf(b.leader.bidStatus);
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
  const rows = await getDb().select().from(leaders).where(eq(leaders.slug, slug)).limit(1);
  const leader = rows[0];
  if (!leader) return null;

  const [track, cases, activities, rumours, events] = await Promise.all([
    getDb()
      .select()
      .from(trackRecordItems)
      .where(eq(trackRecordItems.leaderId, leader.id))
      .orderBy(desc(trackRecordItems.itemDate)),
    getDb()
      .select()
      .from(courtCases)
      .where(eq(courtCases.leaderId, leader.id))
      .orderBy(desc(courtCases.lastUpdated)),
    getDb()
      .select()
      .from(dailyActivity)
      .where(eq(dailyActivity.leaderId, leader.id))
      .orderBy(desc(dailyActivity.activityDate)),
    getDb()
      .select()
      .from(rumoursClaims)
      .where(eq(rumoursClaims.leaderId, leader.id))
      .orderBy(desc(rumoursClaims.dateSpotted)),
    getDb()
      .select()
      .from(campaignEvents)
      .where(
        and(
          eq(campaignEvents.leaderSlug, leader.slug),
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
  return getDb()
    .select({ id: leaders.id, slug: leaders.slug, fullName: leaders.fullName })
    .from(leaders);
}

export async function getFilterOptions() {
  const rows = await getDb()
    .select({ party: leaders.partyOrMovement })
    .from(leaders);
  const uniq = (xs: (string | null)[]) =>
    Array.from(new Set(xs.filter((x): x is string => !!x))).sort();
  return { parties: uniq(rows.map((r) => r.party)) };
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
    leaderCount: l.length,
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
  const rows = await getDb().select().from(leaders).where(inArray(leaders.slug, slugs));
  const order = new Map(slugs.map((s, i) => [s, i]));
  rows.sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99));

  const [allTrack, allCases, allActivity] = await Promise.all([
    getDb().select().from(trackRecordItems).where(
      inArray(trackRecordItems.leaderId, rows.map((r) => r.id))
    ),
    getDb().select().from(courtCases).where(
      inArray(courtCases.leaderId, rows.map((r) => r.id))
    ),
    getDb().select().from(dailyActivity)
      .where(inArray(dailyActivity.leaderId, rows.map((r) => r.id)))
      .orderBy(desc(dailyActivity.activityDate)),
  ]);

  return rows.map((leader) => ({
    leader,
    tier: tierFor(
      allTrack.filter((t) => t.leaderId === leader.id),
      allCases.filter((c) => c.leaderId === leader.id)
    ),
    track: allTrack.filter((t) => t.leaderId === leader.id),
    cases: allCases.filter((c) => c.leaderId === leader.id),
    activities: allActivity.filter((a) => a.leaderId === leader.id),
  }));
}
