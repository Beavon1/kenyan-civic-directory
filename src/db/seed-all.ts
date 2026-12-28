import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { getDb, getPool } from "./index";
import { campaignEvents, leaders, trackRecordItems, type ElectoralArea } from "./schema";

interface SeedPledge {
  pledge_id: string;
  sector: string;
  promise: string;
  status:
    | "completed"
    | "in_progress"
    | "stalled"
    | "no_evidence_of_start"
    | "conflicting_data";
  evidence_summary: string;
  source_name: string;
  source_url: string;
}

interface SeedTrackItem {
  type:
    | "positive_achievement"
    | "criticism_controversy"
    | "policy_pledge"
    | "hit"
    | "miss"
    | "audit_flag";
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  itemDate: string;
  verificationStatus: "Verified" | "Disputed";
}

/* ── Optional media: leader photo + campaign events ─────────────────── */
// Photos only render when verification_status is "verified" AND verified_at is set.
interface RawPhoto {
  url: string;
  source: string;
  credit?: string;
  verified_at?: string;
  verification_status: "verified" | "pending_review";
}

// Events only reach the database when verification_status is "verified".
interface RawCampaignEvent {
  title: string;
  event_type: string;
  event_date: string; // YYYY-MM-DD
  status: "completed" | "upcoming" | "postponed" | "unconfirmed";
  county_code?: string; // 3-digit code; defaults to the file's county_code
  venue?: string;
  summary?: string;
  source_url: string;
  verification_status: "verified" | "pending_review";
}

interface ResolvedPhoto {
  url: string;
  source: string;
  credit: string;
  verifiedAt: string;
}

interface ResolvedEvent {
  leaderSlug: string;
  title: string;
  eventType: string;
  eventDate: string;
  status: RawCampaignEvent["status"];
  countyCode: string;
  venue: string;
  summary: string;
  sourceUrl: string;
}

interface VerifiedRecord {
  entry: SeedLeaderCamel;
  photo: ResolvedPhoto | null;
  events: ResolvedEvent[];
  pendingEvents: number;
}

interface SeedLeaderCamel {
  slug: string;
  fullName: string;
  photoUrl?: string;
  officeStatus?: "incumbent" | "former_officeholder" | "no_current_seat";
  aspirant2027?: boolean;
  seatLevel: string;
  currentRoleStatus: string;
  currentPositionTitle: string;
  currentElectoralArea: ElectoralArea;
  vyingSeatLevel: string;
  vyingElectoralArea: ElectoralArea;
  iebcClearanceStatus: string;
  partyOrMovement: string;
  bidStatus: string;
  bioSummary: string;
  education: string[];
  careerTimeline: { role: string; years: string }[];
  lastVerifiedDate: string;
  trackRecord?: SeedTrackItem[];
  pledges?: SeedPledge[];
  photo?: RawPhoto;
  events?: RawCampaignEvent[];
}

interface SeedLeaderSnake {
  slug: string;
  full_name: string | null;
  seat_level: string;
  county: string;
  constituency: string | null;
  ward: string | null;
  party_or_movement: string | null;
  term_status: string;
  office_status?: "incumbent" | "former_officeholder" | "no_current_seat";
  aspirant_2027?: boolean;
  verification_status?: string;
  source_name?: string;
  source_url?: string;
  office_start_year?: string;
  photo_url?: string;
  bio_summary?: string;
  pledges?: SeedPledge[];
  photo?: RawPhoto;
  events?: RawCampaignEvent[];
}

interface SeedAspirant {
  slug: string;
  full_name: string;
  seat_level: string;
  county?: string;
  office_status?: "incumbent" | "former_officeholder" | "no_current_seat";
  aspirant_2027?: boolean;
  candidacy_status: "declared_aspirant" | "party_flagbearer" | "iebc_cleared";
  party_or_movement: string;
  key_platform_points?: string[];
  source_name?: string;
  source_url: string;
  bio_summary?: string;
  photo_url?: string;
  photo?: RawPhoto;
  events?: RawCampaignEvent[];
}

interface CountySeedFile {
  // Existing camelCase schema
  county?: string;
  countyCode?: string;
  sourceNote?: string;
  pendingSlots?: {
    level: string;
    note: string;
  }[];
  // New snake_case schema
  county_code?: string;
  county_name?: string;
  term?: string;
  coverage_status?: string;
  last_verified_date?: string;
  aspirants_2027?: SeedAspirant[];
  leaders: (SeedLeaderCamel | SeedLeaderSnake)[];
}

function isSnakeLeader(entry: SeedLeaderCamel | SeedLeaderSnake): entry is SeedLeaderSnake {
  return "full_name" in entry;
}

function formatSeatLevel(seat: string): string {
  switch (seat.toLowerCase()) {
    case "president":
      return "President";
    case "governor":
      return "Governor";
    case "senator":
      return "Senator";
    case "woman_rep":
    case "woman representative":
      return "Woman Representative";
    case "mp":
      return "MP";
    case "mca":
      return "MCA";
    default:
      return seat;
  }
}

function formatCandidacyStatus(status: SeedAspirant["candidacy_status"]): string {
  switch (status) {
    case "iebc_cleared":
      return "IEBC Cleared";
    case "party_flagbearer":
      return "Party Nominee";
    case "declared_aspirant":
    default:
      return "Aspirant (Pre-Nomination)";
  }
}

function normalizeAspirant(entry: SeedAspirant, fallbackDate: string): SeedLeaderCamel {
  const seatLabel = formatSeatLevel(entry.seat_level);
  const county = entry.county ?? "National";
  const area: ElectoralArea = {
    country: "Kenya",
    county,
    constituency: "",
    ward: "",
  };
  const platformTrack: SeedTrackItem[] = (entry.key_platform_points ?? []).map((pt, idx) => ({
    type: "policy_pledge",
    title: `2027 Platform Priority ${idx + 1}`,
    summary: pt,
    sourceName: entry.source_name ?? "Public declaration",
    sourceUrl: entry.source_url,
    itemDate: fallbackDate,
    verificationStatus: "Verified",
  }));

  const officeStatus = entry.office_status ?? "no_current_seat";
  const currentRoleStatus =
    officeStatus === "incumbent"
      ? "Incumbent"
      : officeStatus === "former_officeholder"
        ? "Former Officeholder"
        : "No Current Seat";

  return {
    slug: entry.slug,
    fullName: entry.full_name,
    photoUrl: entry.photo_url ?? "",
    officeStatus,
    aspirant2027: entry.aspirant_2027 ?? true,
    seatLevel: seatLabel,
    currentRoleStatus,
    currentPositionTitle:
      officeStatus === "incumbent"
        ? `Sitting Officeholder · 2027 ${seatLabel} Aspirant (Pre-IEBC)`
        : officeStatus === "former_officeholder"
          ? "Former Officeholder (No Current Seat)"
          : "No Current Seat",
    currentElectoralArea: area,
    vyingSeatLevel: seatLabel,
    vyingElectoralArea: area,
    iebcClearanceStatus: formatCandidacyStatus(entry.candidacy_status),
    partyOrMovement: entry.party_or_movement,
    bidStatus: "Declared",
    bioSummary:
      entry.bio_summary ??
      `${entry.full_name} is a publicly declared 2027 ${seatLabel} aspirant (${entry.party_or_movement}). Source: ${entry.source_name ?? entry.source_url}.`,
    education: [],
    careerTimeline: [],
    lastVerifiedDate: fallbackDate,
    trackRecord: platformTrack,
  };
}

function mapPledgeStatusToType(status: SeedPledge["status"]): "hit" | "miss" | "audit_flag" {
  switch (status) {
    case "completed":
      return "hit";
    case "stalled":
    case "no_evidence_of_start":
      return "miss";
    case "in_progress":
    case "conflicting_data":
    default:
      return "audit_flag";
  }
}

function pledgeToTrackItem(pledge: SeedPledge, fallbackDate: string): SeedTrackItem {
  return {
    type: mapPledgeStatusToType(pledge.status),
    title: `[${pledge.pledge_id}] ${pledge.sector}: ${pledge.promise}`,
    summary: `[${pledge.status}] ${pledge.evidence_summary}`,
    sourceName: pledge.source_name,
    sourceUrl: pledge.source_url,
    itemDate: fallbackDate,
    verificationStatus: pledge.status === "conflicting_data" ? "Disputed" : "Verified",
  };
}

function normalizeLeader(
  entry: SeedLeaderCamel | SeedLeaderSnake,
  fallbackDate: string
): SeedLeaderCamel | null {
  if (!isSnakeLeader(entry)) {
    const pledgeItems = (entry.pledges ?? []).map((p) => pledgeToTrackItem(p, fallbackDate));
    if (pledgeItems.length === 0) return entry;
    return {
      ...entry,
      trackRecord: [...(entry.trackRecord ?? []), ...pledgeItems],
    };
  }

  // Skip pending/unverified slots with null full_name
  if (entry.full_name === null || entry.verification_status === "pending_gazette_import") {
    return null;
  }

  const seatLabel = formatSeatLevel(entry.seat_level);
  const constituency = entry.constituency ?? "";
  const ward = entry.ward ?? "";
  const areaLabel = ward
    ? `${ward} Ward, ${entry.county}`
    : constituency
      ? `${constituency} Constituency, ${entry.county}`
      : `${entry.county} County`;
  const isIncumbent = entry.term_status.toLowerCase() === "incumbent";
  const officeStartYear = entry.office_start_year ?? "2022";
  const positionTerm = entry.office_start_year
    ? `${entry.office_start_year}–2027`
    : "2022–2027";

  const officeStatus =
    entry.office_status ?? (isIncumbent ? "incumbent" : "former_officeholder");

  return {
    slug: entry.slug,
    fullName: entry.full_name,
    photoUrl: entry.photo_url ?? "",
    officeStatus,
    aspirant2027: entry.aspirant_2027 ?? false,
    seatLevel: seatLabel,
    currentRoleStatus:
      officeStatus === "incumbent"
        ? "Incumbent"
        : officeStatus === "former_officeholder"
          ? "Former Officeholder"
          : "No Current Seat",
    currentPositionTitle: `${seatLabel}, ${areaLabel} (${positionTerm})`,
    currentElectoralArea: {
      country: "Kenya",
      county: entry.county,
      constituency,
      ward,
    },
    vyingSeatLevel: seatLabel,
    vyingElectoralArea: {
      country: "Kenya",
      county: entry.county,
      constituency,
      ward,
    },
    iebcClearanceStatus: "Aspirant (Pre-Nomination)",
    partyOrMovement: entry.party_or_movement ?? "Independent",
    bidStatus: isIncumbent ? "Incumbent" : "Declared",
    bioSummary:
      entry.bio_summary ??
      `${entry.full_name} is the ${isIncumbent ? "incumbent " : ""}${seatLabel} for ${areaLabel} (${entry.party_or_movement ?? "Independent"}). Source: ${entry.source_name ?? "Public record"}.`,
    education: [],
    careerTimeline: isIncumbent
      ? [{ role: `${seatLabel}, ${areaLabel}`, years: `${officeStartYear}–present` }]
      : [],
    lastVerifiedDate: fallbackDate,
    trackRecord: (entry.pledges ?? []).map((p) => pledgeToTrackItem(p, fallbackDate)),
  };
}

/* ── Media validation (photos + events) ─────────────────────────────── */
const PLACEHOLDER_RE = /\bsample\b|placeholder|lorem ipsum/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EVENT_STATUSES: RawCampaignEvent["status"][] = ["completed", "upcoming", "postponed", "unconfirmed"];

function isHttpsUrl(v: string | undefined): boolean {
  if (!v) return false;
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}

function assertNoPlaceholder(where: string, text: string) {
  if (PLACEHOLDER_RE.test(text)) {
    throw new Error(`${where}: placeholder text is not allowed in seed data ("${text.slice(0, 80)}")`);
  }
}

function resolvePhoto(raw: RawPhoto | undefined, where: string): ResolvedPhoto | null {
  if (!raw || raw.verification_status !== "verified") return null;
  if (!isHttpsUrl(raw.url)) throw new Error(`${where}: photo.url must be an https URL`);
  if (!raw.source?.trim()) throw new Error(`${where}: photo.source is required for verified photos`);
  if (!raw.verified_at || !DATE_RE.test(raw.verified_at)) {
    throw new Error(`${where}: photo.verified_at (YYYY-MM-DD) is required for verified photos`);
  }
  assertNoPlaceholder(`${where} photo`, [raw.url, raw.source, raw.credit ?? ""].join(" "));
  return { url: raw.url, source: raw.source, credit: raw.credit ?? "", verifiedAt: raw.verified_at };
}

function resolveEvents(
  raw: RawCampaignEvent[] | undefined,
  leaderSlug: string,
  fileCountyCode: string,
  where: string
): { verified: ResolvedEvent[]; pending: number } {
  const verified: ResolvedEvent[] = [];
  let pending = 0;
  for (const ev of raw ?? []) {
    const label = `${where} event "${ev.title}" (${leaderSlug})`;
    if (!ev.title?.trim()) throw new Error(`${label}: title is required`);
    if (!ev.event_type?.trim()) throw new Error(`${label}: event_type is required`);
    if (!DATE_RE.test(ev.event_date ?? "")) throw new Error(`${label}: event_date must be YYYY-MM-DD`);
    if (!EVENT_STATUSES.includes(ev.status)) {
      throw new Error(`${label}: status must be one of ${EVENT_STATUSES.join(", ")}`);
    }
    if (!["verified", "pending_review"].includes(ev.verification_status)) {
      throw new Error(`${label}: verification_status must be verified or pending_review`);
    }
    const countyCode = ev.county_code ?? fileCountyCode;
    if (countyCode && !/^\d{3}$/.test(countyCode)) throw new Error(`${label}: county_code must be 3 digits`);
    if (!isHttpsUrl(ev.source_url)) throw new Error(`${label}: source_url must be an https URL`);
    assertNoPlaceholder(label, [ev.title, ev.event_type, ev.venue ?? "", ev.summary ?? "", ev.source_url].join(" "));

    if (ev.verification_status !== "verified") {
      pending++;
      continue;
    }
    verified.push({
      leaderSlug,
      title: ev.title.trim(),
      eventType: ev.event_type.trim(),
      eventDate: ev.event_date,
      status: ev.status,
      countyCode,
      venue: ev.venue ?? "",
      summary: ev.summary ?? "",
      sourceUrl: ev.source_url,
    });
  }
  return { verified, pending };
}

async function main() {
  const dataDir = path.join(process.cwd(), "src", "db", "data", "counties");
  if (!fs.existsSync(dataDir)) {
    throw new Error(`County data directory not found: ${dataDir}`);
  }

  const nationalFile = path.join(process.cwd(), "src", "db", "data", "national.json");
  const countyFiles = fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => ({ label: f, fullPath: path.join(dataDir, f) }));

  const fileEntries = [
    ...(fs.existsSync(nationalFile)
      ? [{ label: "national.json", fullPath: nationalFile }]
      : []),
    ...countyFiles,
  ];

  if (fileEntries.length === 0) {
    console.log("No seed JSON files found in", dataDir);
    return;
  }

  const validateOnly = process.argv.includes("--validate-only");
  const loadedFiles: {
    file: string;
    parsed: CountySeedFile;
    countyLabel: string;
    verified: VerifiedRecord[];
    pendingCount: number;
    aspirantsCount: number;
  }[] = [];

  const seenSlugs = new Map<string, string>();
  const seenPledgeIds = new Map<string, string>();
  const duplicateSlugs: string[] = [];
  const duplicatePledgeIds: string[] = [];
  const seenEventKeys = new Map<string, string>();
  const duplicateEvents: string[] = [];

  for (const { label: file, fullPath: filePath } of fileEntries) {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as CountySeedFile;
    const countyLabel = parsed.county_name ?? parsed.county ?? file;
    const fallbackDate = parsed.last_verified_date ?? new Date().toISOString().slice(0, 10);

    const verified: VerifiedRecord[] = [];
    let pendingCount = 0;
    const fileCountyCode = parsed.county_code ?? parsed.countyCode ?? "";

    for (const rawEntry of parsed.leaders) {
      if (!rawEntry.slug || typeof rawEntry.slug !== "string") {
        throw new Error(`Missing or invalid slug in ${file}`);
      }
      const prevFile = seenSlugs.get(rawEntry.slug);
      if (prevFile) {
        duplicateSlugs.push(`${rawEntry.slug} (in ${prevFile} and ${file})`);
      } else {
        seenSlugs.set(rawEntry.slug, file);
      }

      if (Array.isArray(rawEntry.pledges)) {
        for (const p of rawEntry.pledges) {
          const prevPledgeFile = seenPledgeIds.get(p.pledge_id);
          if (prevPledgeFile) {
            duplicatePledgeIds.push(`${p.pledge_id} (in ${prevPledgeFile} and ${file})`);
          } else {
            seenPledgeIds.set(p.pledge_id, file);
          }
        }
      }

      const normalized = normalizeLeader(rawEntry, fallbackDate);
      if (normalized === null) {
        pendingCount++;
      } else {
        const media = resolvePhoto(rawEntry.photo, `${file}:${rawEntry.slug}`);
        const ev = resolveEvents(rawEntry.events, rawEntry.slug, fileCountyCode, file);
        verified.push({ entry: normalized, photo: media, events: ev.verified, pendingEvents: ev.pending });
      }
    }

    const aspirants = Array.isArray(parsed.aspirants_2027) ? parsed.aspirants_2027 : [];
    for (const asp of aspirants) {
      if (!asp.slug || typeof asp.slug !== "string") {
        throw new Error(`Missing or invalid aspirant slug in ${file}`);
      }
      const prevFile = seenSlugs.get(asp.slug);
      if (prevFile) {
        duplicateSlugs.push(`${asp.slug} (in ${prevFile} and ${file})`);
      } else {
        seenSlugs.set(asp.slug, file);
      }
      const media = resolvePhoto(asp.photo, `${file}:${asp.slug}`);
      const ev = resolveEvents(asp.events, asp.slug, fileCountyCode, file);
      verified.push({
        entry: normalizeAspirant(asp, fallbackDate),
        photo: media,
        events: ev.verified,
        pendingEvents: ev.pending,
      });
    }

    // Duplicate natural keys for events would silently overwrite each other.
    for (const rec of verified) {
      for (const ev of rec.events) {
        const key = `${ev.leaderSlug}|${ev.title}|${ev.eventDate}`;
        const prev = seenEventKeys.get(key);
        if (prev) {
          duplicateEvents.push(`${key} (in ${prev} and ${file})`);
        } else {
          seenEventKeys.set(key, file);
        }
      }
    }

    const aspirantsCount = aspirants.length;
    console.log(
      `[validate] ${countyLabel} (${file}): ${verified.length} verified, ${pendingCount} pending_gazette_import, ${aspirantsCount} aspirants_2027`
    );
    loadedFiles.push({ file, parsed, countyLabel, verified, pendingCount, aspirantsCount });
  }

  if (duplicateSlugs.length > 0) {
    throw new Error(
      `Duplicate leader slugs detected before upsert:\n  - ${duplicateSlugs.join("\n  - ")}`
    );
  }

  if (duplicateEvents.length > 0) {
    throw new Error(
      `Duplicate campaign event keys (leader_slug + title + event_date) detected:\n  - ${duplicateEvents.join("\n  - ")}`
    );
  }

  if (duplicatePledgeIds.length > 0) {
    throw new Error(
      `Duplicate pledge_id values detected before upsert:\n  - ${duplicatePledgeIds.join("\n  - ")}`
    );
  }

  if (validateOnly) {
    const totalVerified = loadedFiles.reduce((acc, f) => acc + f.verified.length, 0);
    const totalPending = loadedFiles.reduce((acc, f) => acc + f.pendingCount, 0);
    const totalPhotos = loadedFiles.reduce((acc, f) => acc + f.verified.filter((v) => v.photo).length, 0);
    const totalEvents = loadedFiles.reduce((acc, f) => acc + f.verified.reduce((n, v) => n + v.events.length, 0), 0);
    const totalPendingEvents = loadedFiles.reduce((acc, f) => acc + f.verified.reduce((n, v) => n + v.pendingEvents, 0), 0);
    console.log(
      `Validation passed across ${loadedFiles.length} files: ${totalVerified} verified leaders, ${totalPending} pending slots, ${seenPledgeIds.size} pledges, ${totalPhotos} verified photos, ${totalEvents} verified campaign events (${totalPendingEvents} pending_review, not seeded), 0 duplicate slugs.`
    );
    return;
  }

  const db = getDb();
  let leadersUpserted = 0;
  let trackItemsInserted = 0;
  let trackItemsSkipped = 0;
  let eventsUpserted = 0;

  for (const { file, parsed, countyLabel, verified, pendingCount } of loadedFiles) {
    console.log(
      `Processing ${countyLabel} (${file}) — ${verified.length} verified records (${pendingCount} pending skipped)…`
    );

    for (const rec of verified) {
      const entry = rec.entry;
      const [upserted] = await db
        .insert(leaders)
        .values({
          slug: entry.slug,
          fullName: entry.fullName,
          photoUrl: rec.photo?.url ?? entry.photoUrl ?? "",
          photoSource: rec.photo?.source ?? "none",
          photoCredit: rec.photo?.credit ?? "",
          photoVerifiedAt: rec.photo ? new Date(`${rec.photo.verifiedAt}T00:00:00Z`) : null,
          photoStatus: rec.photo ? "verified" : entry.photoUrl ? "unverified_portrait" : "none",
          officeStatus: entry.officeStatus ?? "no_current_seat",
          aspirant2027: entry.aspirant2027 ?? false,
          seatLevel: entry.seatLevel,
          currentRoleStatus: entry.currentRoleStatus,
          currentPositionTitle: entry.currentPositionTitle,
          currentElectoralArea: entry.currentElectoralArea,
          vyingSeatLevel: entry.vyingSeatLevel,
          vyingElectoralArea: entry.vyingElectoralArea,
          iebcClearanceStatus: entry.iebcClearanceStatus,
          partyOrMovement: entry.partyOrMovement,
          bidStatus: entry.bidStatus,
          bioSummary: entry.bioSummary,
          education: entry.education,
          careerTimeline: entry.careerTimeline,
          lastVerifiedDate: entry.lastVerifiedDate,
        })
        .onConflictDoUpdate({
          target: leaders.slug,
          set: {
            fullName: entry.fullName,
            photoUrl: rec.photo?.url ?? entry.photoUrl ?? "",
            photoSource: rec.photo?.source ?? "none",
            photoCredit: rec.photo?.credit ?? "",
            photoVerifiedAt: rec.photo ? new Date(`${rec.photo.verifiedAt}T00:00:00Z`) : null,
            photoStatus: rec.photo ? "verified" : entry.photoUrl ? "unverified_portrait" : "none",
            officeStatus: entry.officeStatus ?? "no_current_seat",
            aspirant2027: entry.aspirant2027 ?? false,
            seatLevel: entry.seatLevel,
            currentRoleStatus: entry.currentRoleStatus,
            currentPositionTitle: entry.currentPositionTitle,
            currentElectoralArea: entry.currentElectoralArea,
            vyingSeatLevel: entry.vyingSeatLevel,
            vyingElectoralArea: entry.vyingElectoralArea,
            iebcClearanceStatus: entry.iebcClearanceStatus,
            partyOrMovement: entry.partyOrMovement,
            bidStatus: entry.bidStatus,
            bioSummary: entry.bioSummary,
            education: entry.education,
            careerTimeline: entry.careerTimeline,
            lastVerifiedDate: entry.lastVerifiedDate,
          },
        })
        .returning({ id: leaders.id, slug: leaders.slug });

      leadersUpserted++;

      for (const ev of rec.events) {
        await db
          .insert(campaignEvents)
          .values({
            leaderSlug: ev.leaderSlug,
            title: ev.title,
            eventType: ev.eventType,
            eventDate: ev.eventDate,
            status: ev.status,
            countyCode: ev.countyCode,
            venue: ev.venue,
            summary: ev.summary,
            sourceUrl: ev.sourceUrl,
            verificationStatus: "verified",
          })
          .onConflictDoUpdate({
            target: [campaignEvents.leaderSlug, campaignEvents.title, campaignEvents.eventDate],
            set: {
              eventType: ev.eventType,
              status: ev.status,
              countyCode: ev.countyCode,
              venue: ev.venue,
              summary: ev.summary,
              sourceUrl: ev.sourceUrl,
              verificationStatus: "verified",
            },
          });
        eventsUpserted++;
      }

      if (entry.trackRecord && entry.trackRecord.length > 0) {
        for (const item of entry.trackRecord) {
          const existing = await db
            .select({ id: trackRecordItems.id })
            .from(trackRecordItems)
            .where(
              and(
                eq(trackRecordItems.leaderId, upserted.id),
                eq(trackRecordItems.title, item.title)
              )
            )
            .limit(1);

          if (existing.length > 0) {
            await db
              .update(trackRecordItems)
              .set({
                type: item.type,
                summary: item.summary,
                sourceName: item.sourceName,
                sourceUrl: item.sourceUrl,
                itemDate: item.itemDate,
                verificationStatus: item.verificationStatus,
              })
              .where(eq(trackRecordItems.id, existing[0].id));
            trackItemsSkipped++;
            continue;
          }

          await db.insert(trackRecordItems).values({
            leaderId: upserted.id,
            type: item.type,
            title: item.title,
            summary: item.summary,
            sourceName: item.sourceName,
            sourceUrl: item.sourceUrl,
            itemDate: item.itemDate,
            verificationStatus: item.verificationStatus,
          });
          trackItemsInserted++;
        }
      }
    }

    if (parsed.pendingSlots && parsed.pendingSlots.length > 0) {
      for (const slot of parsed.pendingSlots) {
        console.log(`  [pending/unverified] ${slot.level}: ${slot.note}`);
      }
    }
  }

  console.log(
    `Done. Upserted ${leadersUpserted} leaders; inserted ${trackItemsInserted} track_record_items (${trackItemsSkipped} already existed); upserted ${eventsUpserted} verified campaign_events.`
  );
  await getPool().end();
}

main().catch((err) => {
  console.error("Bulk seed failed:", err);
  process.exit(1);
});
