import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  boolean,
  jsonb,
  date,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export interface ElectoralArea {
  country: string;
  county: string;
  constituency: string;
  ward: string;
}

const EMPTY_AREA: ElectoralArea = { country: "Kenya", county: "", constituency: "", ward: "" };

/* ── Leaders ─────────────────────────────────────────────────────────── */
export const leaders = pgTable("leaders", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  fullName: text("full_name").notNull(),
  photoUrl: text("photo_url").notNull().default(""),
  photoSource: text("photo_source").notNull().default("none"), // wikimedia | parliament_ke | county_assembly | official_press | none
  photoCredit: text("photo_credit").notNull().default(""), // photographer / rights holder
  photoVerifiedAt: timestamp("photo_verified_at", { withTimezone: true }), // null = not verified, never shown
  photoStatus: text("photo_status").notNull().default("none"), // verified | unverified_portrait | none
  // ── CURRENT role (where they lead TODAY) ───────────────────────────
  officeStatus: text("office_status").notNull().default("no_current_seat"), // incumbent | former_officeholder | no_current_seat
  aspirant2027: boolean("aspirant_2027").notNull().default(false),
  seatLevel: text("seat_level").notNull(), // President | Governor | Senator | Woman Representative | MP | MCA
  currentRoleStatus: text("current_role_status").notNull(), // Incumbent | Former Officeholder | First-Time Aspirant | Appointed Official
  currentPositionTitle: text("current_position_title")
    .notNull()
    .default("None (Private Citizen)"),
  currentElectoralArea: jsonb("current_electoral_area")
    .$type<ElectoralArea>()
    .notNull()
    .default(EMPTY_AREA),
  // ── 2027 VYING (where they seek YOUR vote) ─────────────────────────
  vyingSeatLevel: text("vying_seat_level")
    .notNull()
    .default("Not Vying / Unconfirmed"), // …or one of the 6 seat levels
  vyingElectoralArea: jsonb("vying_electoral_area")
    .$type<ElectoralArea>()
    .notNull()
    .default(EMPTY_AREA),
  iebcClearanceStatus: text("iebc_clearance_status")
    .notNull()
    .default("Aspirant (Pre-Nomination)"), // Aspirant (Pre-Nomination) | Party Nominee | Independent Aspirant | IEBC Cleared
  partyOrMovement: text("party_or_movement").notNull(),
  bidStatus: text("bid_status").notNull(), // Declared | Exploring | Incumbent
  bioSummary: text("bio_summary").notNull(),
  education: jsonb("education").$type<string[]>().notNull().default([]),
  careerTimeline: jsonb("career_timeline")
    .$type<{ role: string; years: string }[]>()
    .notNull()
    .default([]),
  lastVerifiedDate: date("last_verified_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Track record items ──────────────────────────────────────────────── */
export const trackRecordItems = pgTable("track_record_items", {
  id: serial("id").primaryKey(),
  leaderId: integer("leader_id")
    .notNull()
    .references(() => leaders.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // positive_achievement | criticism_controversy | policy_pledge
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  sourceName: text("source_name").notNull(),
  sourceUrl: text("source_url").notNull(),
  itemDate: date("date").notNull(),
  verificationStatus: text("verification_status").notNull(), // Verified | Disputed
});

/* ── Court cases / disputes ──────────────────────────────────────────── */
export const courtCases = pgTable("court_cases", {
  id: serial("id").primaryKey(),
  leaderId: integer("leader_id")
    .notNull()
    .references(() => leaders.id, { onDelete: "cascade" }),
  caseTitle: text("case_title").notNull(),
  courtName: text("court_name").notNull(),
  caseNumber: text("case_number").notNull().default(""),
  summary: text("summary").notNull(),
  status: text("status").notNull(), // Active / Pending | Appealed | Ruling Delivered | Dismissed / Set Aside | Unconfirmed Filing
  lastUpdated: date("last_updated").notNull(),
  sourceUrl: text("source_url").notNull(),
});

/* ── Daily activity ──────────────────────────────────────────────────── */
export const dailyActivity = pgTable("daily_activity", {
  id: serial("id").primaryKey(),
  leaderId: integer("leader_id")
    .notNull()
    .references(() => leaders.id, { onDelete: "cascade" }),
  activityDate: date("activity_date").notNull(),
  activityType: text("activity_type").notNull(), // Speech | Rally | Parliament / Official Action | Media Interview
  location: text("location").notNull(),
  headline: text("headline").notNull(),
  keyQuotesOrSummary: text("key_quotes_or_summary").notNull(),
  sourceName: text("source_name").notNull(),
  sourceUrl: text("source_url").notNull(),
});

/* ── Rumours & fact-checks ───────────────────────────────────────────── */
export const rumoursClaims = pgTable("rumours_claims", {
  id: serial("id").primaryKey(),
  leaderId: integer("leader_id")
    .notNull()
    .references(() => leaders.id, { onDelete: "cascade" }),
  dateSpotted: date("date_spotted").notNull(),
  claimText: text("claim_text").notNull(),
  status: text("status").notNull(), // Unverified Rumour | Under Fact-Check | Debunked | Partially True
  factCheckNote: text("fact_check_note").notNull().default(""),
  sourceUrl: text("source_url").notNull().default(""),
});

/* ── Campaign trails & events ────────────────────────────────────────── */
export const campaignEvents = pgTable(
  "campaign_events",
  {
    id: serial("id").primaryKey(),
    leaderSlug: text("leader_slug").notNull(),
    title: text("title").notNull(),
    eventType: text("event_type").notNull(), // Rally | Town Hall | Tour | Media Interview | Debate | Launch | Other
    eventDate: date("event_date").notNull(),
    status: text("status").notNull(), // completed | upcoming | postponed | unconfirmed
    countyCode: text("county_code").notNull().default(""),
    venue: text("venue").notNull().default(""),
    summary: text("summary").notNull().default(""),
    sourceUrl: text("source_url").notNull().default(""),
    verificationStatus: text("verification_status").notNull(), // verified | pending_review
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    // Natural key used by seed-all.ts for idempotent upserts.
    leaderEventKey: uniqueIndex("campaign_events_leader_title_date_uq").on(
      t.leaderSlug,
      t.title,
      t.eventDate
    ),
  })
);

/* ── Public submissions ──────────────────────────────────────────────── */
export const publicSubmissions = pgTable("public_submissions", {
  id: serial("id").primaryKey(),
  leaderId: integer("leader_id")
    .notNull()
    .references(() => leaders.id, { onDelete: "cascade" }),
  submissionType: text("submission_type").notNull(), // Daily Update | Court Update | Rumour Report | Correction / Right of Reply
  details: text("details").notNull(),
  evidenceUrl: text("evidence_url").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  reviewed: boolean("reviewed").notNull().default(false),
  reviewDecision: text("review_decision").notNull().default(""), // approved | rejected
});

export type Leader = typeof leaders.$inferSelect;
export type TrackRecordItem = typeof trackRecordItems.$inferSelect;
export type CourtCase = typeof courtCases.$inferSelect;
export type DailyActivity = typeof dailyActivity.$inferSelect;
export type RumourClaim = typeof rumoursClaims.$inferSelect;
export type PublicSubmission = typeof publicSubmissions.$inferSelect;
export type CampaignEvent = typeof campaignEvents.$inferSelect;
