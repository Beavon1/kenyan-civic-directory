import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { getDb, getPool } from "./index";
import { leaders, trackRecordItems, type ElectoralArea } from "./schema";

interface SeedTrackItem {
  type: "positive_achievement" | "criticism_controversy" | "policy_pledge";
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  itemDate: string;
  verificationStatus: "Verified" | "Disputed";
}

interface SeedLeader {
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
}

interface CountySeedFile {
  county: string;
  countyCode?: string;
  sourceNote: string;
  pendingSlots?: {
    level: string;
    note: string;
  }[];
  leaders: SeedLeader[];
}

async function main() {
  const dataDir = path.join(process.cwd(), "src", "db", "data", "counties");
  if (!fs.existsSync(dataDir)) {
    throw new Error(`County data directory not found: ${dataDir}`);
  }

  const files = fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  if (files.length === 0) {
    console.log("No county JSON files found in", dataDir);
    return;
  }

  const db = getDb();
  let leadersUpserted = 0;
  let trackItemsInserted = 0;
  let trackItemsSkipped = 0;

  for (const file of files) {
    const filePath = path.join(dataDir, file);
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as CountySeedFile;

    console.log(`Processing ${parsed.county} (${file}) — ${parsed.leaders.length} verified records…`);

    for (const entry of parsed.leaders) {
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
