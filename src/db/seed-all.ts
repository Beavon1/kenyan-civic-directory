import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { getDb, getPool } from "./index";
import { leaders, trackRecordItems, type ElectoralArea } from "./schema";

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

interface SeedLeaderCamel {
  slug: string;
  fullName: string;
  photoUrl?: string;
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
  verification_status?: string;
  source_name?: string;
  source_url?: string;
  office_start_year?: string;
  photo_url?: string;
  bio_summary?: string;
  pledges?: SeedPledge[];
}

interface SeedAspirant {
  slug: string;
  full_name: string;
  seat_level: string;
  county?: string;
  candidacy_status: "declared_aspirant" | "party_flagbearer" | "iebc_cleared";
  party_or_movement: string;
  key_platform_points?: string[];
  source_name?: string;
  source_url: string;
  bio_summary?: string;
  photo_url?: string;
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

  return {
    slug: entry.slug,
    fullName: entry.full_name,
    photoUrl: entry.photo_url ?? "",
    seatLevel: seatLabel,
    currentRoleStatus: "Declared 2027 Aspirant",
    currentPositionTitle: `2027 ${seatLabel} Aspirant (Pre-IEBC)`,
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

  return {
    slug: entry.slug,
    fullName: entry.full_name,
    photoUrl: entry.photo_url ?? "",
    seatLevel: seatLabel,
    currentRoleStatus: isIncumbent ? "Incumbent" : "Former Officeholder",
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
    verified: SeedLeaderCamel[];
    pendingCount: number;
    aspirantsCount: number;
  }[] = [];

  const seenSlugs = new Map<string, string>();
  const seenPledgeIds = new Map<string, string>();
  const duplicateSlugs: string[] = [];
  const duplicatePledgeIds: string[] = [];

  for (const { label: file, fullPath: filePath } of fileEntries) {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as CountySeedFile;
    const countyLabel = parsed.county_name ?? parsed.county ?? file;
    const fallbackDate = parsed.last_verified_date ?? new Date().toISOString().slice(0, 10);

    const verified: SeedLeaderCamel[] = [];
    let pendingCount = 0;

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
        verified.push(normalized);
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
      verified.push(normalizeAspirant(asp, fallbackDate));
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

  if (duplicatePledgeIds.length > 0) {
    throw new Error(
      `Duplicate pledge_id values detected before upsert:\n  - ${duplicatePledgeIds.join("\n  - ")}`
    );
  }

  if (validateOnly) {
    const totalVerified = loadedFiles.reduce((acc, f) => acc + f.verified.length, 0);
    const totalPending = loadedFiles.reduce((acc, f) => acc + f.pendingCount, 0);
    console.log(
      `Validation passed across ${loadedFiles.length} files: ${totalVerified} verified leaders, ${totalPending} pending slots, ${seenPledgeIds.size} pledges, 0 duplicate slugs.`
    );
    return;
  }

  const db = getDb();
  let leadersUpserted = 0;
  let trackItemsInserted = 0;
  let trackItemsSkipped = 0;

  for (const { file, parsed, countyLabel, verified, pendingCount } of loadedFiles) {
    console.log(
      `Processing ${countyLabel} (${file}) — ${verified.length} verified records (${pendingCount} pending skipped)…`
    );

    for (const entry of verified) {
      const [upserted] = await db
        .insert(leaders)
        .values({
          slug: entry.slug,
          fullName: entry.fullName,
          photoUrl: entry.photoUrl ?? "",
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
    `Done. Upserted ${leadersUpserted} leaders; inserted ${trackItemsInserted} track_record_items (${trackItemsSkipped} already existed).`
  );
  await getPool().end();
}

main().catch((err) => {
  console.error("Bulk seed failed:", err);
  process.exit(1);
});
