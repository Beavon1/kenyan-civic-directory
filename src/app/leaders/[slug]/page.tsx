import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck2,
  Flag,
  MapPin,
  GraduationCap,
  Briefcase,
  ExternalLink,
  Scale,
  Megaphone,
  Mic2,
  Users,
  Newspaper,
  ShieldCheck,
  AlertTriangle,
  TriangleAlert,
  Landmark,
  CheckCircle2,
  Quote,
  ChevronRight,
  ListChecks,
  FileWarning,
  BadgeCheck,
  Gavel,
  MessageSquareWarning,
} from "lucide-react";
import { getLeaderDetail } from "@/lib/queries";
import ElectoralBadges from "@/components/ElectoralBadges";
import CareerAuditReport from "@/components/CareerAuditReport";
import CampaignTrail, { parseTrailTab } from "@/components/CampaignTrail";
import LeaderPhoto from "@/components/LeaderPhoto";
import WhatsAppShareButton from "@/components/WhatsAppShareButton";
import { formatElectoralArea } from "@/lib/locations";
import {
  bidStatusTone,
  caseStatusTone,
  dbDateLabel,
  parseDbDate,
  rumourStatusTone,
  tierClasses,
  tierDot,
  verificationStatusTone,
} from "@/lib/meta";
import { SITE_URL } from "@/lib/site";

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

/** Null-safe string for DB fields that can be NULL on aspirant rows. */
const str = (v: unknown): string =>
  typeof v === "string" ? v : v == null ? "" : String(v);

/** Null-safe array for relation/jsonb fields that may be missing or JSON null. */
const asArray = <T,>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);

const TABS = [
  { key: "feed", label: "Daily Feed", icon: Megaphone },
  { key: "record", label: "Track Record", icon: ListChecks },
  { key: "cases", label: "Cases & Disputes", icon: Gavel },
  { key: "trail", label: "Campaign Trail & Events", icon: MapPin },
  { key: "rumours", label: "Rumours & Fact-Checks", icon: MessageSquareWarning },
] as const;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const tab = pick(sp.tab);
  // Metadata must never throw (a throw here 500s the route before the page
  // renders): any lookup failure degrades to the not-found title, and every
  // field below is read through null-safe helpers.
  let detail: Awaited<ReturnType<typeof getLeaderDetail>> = null;
  try {
    detail = await getLeaderDetail(slug);
  } catch (err) {
    console.error(`[leader metadata] failed to load "${slug}"`, err);
  }
  if (!detail) return { title: "Leader not found" };
  const { leader } = detail;
  const clean = str(leader.fullName).replace(/^(Dr|Hon)\.?\s*/, "") || "Leader";
  const bio = str(leader.bioSummary);
  const positionTitle = str(leader.currentPositionTitle);
  const badge = str(leader.vyingSeatLevel) || str(leader.seatLevel);
  const ogImage = `/api/og?title=${encodeURIComponent(clean)}&subtitle=${encodeURIComponent(positionTitle)}&badge=${encodeURIComponent(badge)}`;

  const rumoursView = tab === "rumours";
  return {
    title: rumoursView
      ? `Unverified Rumours & Fact-Checks — ${clean} (NOT confirmed facts)`
      : `${clean} — 2027 Profile, Track Record, Cases & Fact-Checks`,
    description: bio
      ? `${bio.slice(0, 155)}…`
      : "Independent, source-linked profile of a 2027 Kenyan election aspirant.",
    alternates: { canonical: `/leaders/${leader.slug}` },
    robots: rumoursView
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      type: "profile",
      url: `/leaders/${leader.slug}`,
      title: `${clean} — Know Your Leader (2027)`,
      description: bio.slice(0, 200),
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${clean} — Know Your Leader (2027)`,
      description: bio.slice(0, 200),
      images: [ogImage],
    },
  };
}

export default async function LeaderProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const tabParam = pick(sp.tab);
  const tab = (TABS.some((t) => t.key === tabParam) ? tabParam : "feed") as (
    typeof TABS
  )[number]["key"];
  const trailTab = parseTrailTab(pick(sp.trail));
  let detail: Awaited<ReturnType<typeof getLeaderDetail>> = null;
  try {
    detail = await getLeaderDetail(slug);
  } catch (err) {
    // Lookup failures (e.g. DB unavailable / schema drift that survives the
    // query-layer fallbacks) are logged, then fall through to the clean 404
    // below instead of an SSR 500. notFound() MUST stay outside this
    // try/catch: it throws a special digest error that a catch would swallow.
    console.error(`[leader page] failed to load "${slug}"`, err);
  }
  if (!detail) notFound();

  const { leader, tier } = detail;
  const track = asArray(detail.track);
  const cases = asArray(detail.cases);
  const activities = asArray(detail.activities);
  const rumours = asArray(detail.rumours);
  const campaignEvents = asArray(detail.campaignEvents).filter(Boolean);
  const education = asArray(leader.education).filter(
    (e) => typeof e === "string" && e.trim()
  );
  const careerTimeline = asArray(leader.careerTimeline).filter(
    (r) => !!r && typeof r === "object"
  );
  const verifiedEvents = campaignEvents.filter(
    (e) => e.verificationStatus === "verified"
  );
  const cleanName = str(leader.fullName).replace(/^(Dr|Hon)\.?\s*/, "");
  const achievements = track.filter((t) => t.type === "positive_achievement");
  const criticisms = track.filter((t) => t.type === "criticism_controversy");
  const pledges = track.filter((t) => t.type === "policy_pledge");

  const areaLabel = formatElectoralArea(leader.currentElectoralArea);
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: str(leader.fullName),
    jobTitle: `${str(leader.currentPositionTitle)} — 2027 General Election (${str(leader.partyOrMovement)})`,
    affiliation: { "@type": "Organization", name: str(leader.partyOrMovement) },
    nationality: { "@type": "Country", name: "Kenya" },
    description: str(leader.bioSummary),
    url: `${SITE_URL}/leaders/${leader.slug}`,
    mainEntityOfPage: `${SITE_URL}/leaders/${leader.slug}`,
    homeLocation: { "@type": "Place", name: areaLabel },
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-4 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-[#1E293B]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All leaders
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden />
        <span className="text-slate-800">{cleanName}</span>
      </nav>

      {/* ════════ PROFILE HEADER ════════ */}
      <section className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-2 hazard-stripes" aria-hidden />
        <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${bidStatusTone(leader.bidStatus)}`}>
                {leader.bidStatus} · 2027 bid
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${tierClasses(tier)}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${tierDot(tier)}`} aria-hidden />
                {tier === "verified" ? "Verified Record" : "Active Case / Disputed"}
              </span>
            </div>

            <h1 className="mt-2 font-serif text-3xl leading-tight font-black tracking-tight text-slate-900 sm:text-4xl">
              {leader.fullName}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Flag className="h-4 w-4 text-[#1E293B]" aria-hidden />
                {leader.partyOrMovement}
              </span>
            </p>
            <div className="mt-3 max-w-2xl">
              <ElectoralBadges leader={leader} variant="profile" />
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
              {leader.bioSummary}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/compare?leaders=${leader.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E293B] px-4 py-2 text-xs font-bold text-[#F8FAFC] transition-transform hover:-translate-y-0.5 hover:bg-[#334155]"
              >
                <Scale className="h-4 w-4" aria-hidden />
                Compare with others
              </Link>
              <Link
                href={`/submit-tip?leader=${leader.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-[#1E293B] hover:text-[#1E293B]"
              >
                <FileWarning className="h-4 w-4" aria-hidden />
                Correct this profile / right of reply
              </Link>
              <WhatsAppShareButton
                title={`${cleanName} — 2027 Civic Profile`}
                description={leader.currentPositionTitle}
                url={`/leaders/${leader.slug}`}
              />
            </div>
          </div>

          {/* Right rail: photo (or monogram fallback) + verification */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <LeaderPhoto leader={leader} size="lg" showCredit />
              <div className="min-w-0 text-[11px] leading-snug text-slate-600">
                <p className="flex items-center gap-1 font-bold text-slate-800">
                  <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden />
                  Last independently verified
                </p>
                <p className="mt-0.5 font-serif text-lg font-black text-[#1E293B]">
                  {dbDateLabel(
                    leader.lastVerifiedDate,
                    { day: "numeric", month: "long", year: "numeric" },
                    "Not yet verified"
                  )}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {track.length} record items · {cases.length} case files · {activities.length} feed entries · {rumours.length} rumours tracked
                </p>
              </div>
            </div>

            {education.length > 0 && (
              <div className="rounded-xl border border-slate-100 p-4">
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                  <GraduationCap className="h-4 w-4 text-[#1E293B]" aria-hidden />
                  Education
                </p>
                <ul className="mt-2 grid gap-1.5">
                  {education.map((e, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-[11px] font-medium leading-snug text-slate-700">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#1E293B]" aria-hidden />
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Career timeline */}
        {careerTimeline.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 sm:px-6">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
              <Briefcase className="h-4 w-4 text-[#1E293B]" aria-hidden />
              Roles &amp; career timeline
            </p>
            <ol className="nice-scroll mt-3 flex gap-3 overflow-x-auto pb-2">
              {careerTimeline.map((role, i) => (
                <li
                  key={i}
                  className="w-52 shrink-0 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <p className="text-[9px] font-black uppercase tracking-wider text-[#1E293B]">
                    {role.years}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold leading-snug text-slate-800">
                    {role.role}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {/* ════════ TAB BAR ════════ */}
      <div className="sticky top-[92px] z-30 -mx-3 mt-4 border-b border-slate-200 bg-[#f7f6f3]/95 px-3 backdrop-blur sm:top-[100px] sm:mx-0 sm:px-0">
        <div className="nice-scroll flex gap-1 overflow-x-auto" role="tablist" aria-label="Profile sections">
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            const count =
              key === "feed" ? activities.length
              : key === "record" ? track.length
              : key === "cases" ? cases.length
              : key === "trail" ? verifiedEvents.length
              : rumours.length;
            return (
              <Link
                key={key}
                role="tab"
                aria-selected={active}
                href={`/leaders/${leader.slug}?tab=${key}`}
                scroll={false}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-[11px] font-bold whitespace-nowrap transition-colors sm:text-xs ${
                  active
                    ? key === "rumours"
                      ? "border-red-600 text-red-700"
                      : "border-[#1E293B] text-[#1E293B]"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
                <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[9px] font-black text-slate-600">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ════════ TAB: DAILY FEED ════════ */}
      {tab === "feed" && (
        <section role="tabpanel" className="mt-4" aria-label="Daily feed">
          <ol className="relative ml-3 border-l-2 border-[#1E293B]/20 pl-6">
            {activities.map((a) => (
              <li key={a.id} className="relative mb-4 last:mb-0">
                <span
                  aria-hidden
                  className="absolute top-4 -left-[31px] h-3.5 w-3.5 rounded-full border-2 border-[#1E293B] bg-[#F8FAFC]"
                />
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                    <ActivityTypePill type={a.activityType} />
                    <span className="text-slate-500">
                      {dbDateLabel(a.activityDate, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <MapPin className="h-3 w-3" aria-hidden />
                      {a.location}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-base leading-snug font-bold text-slate-900">
                    {a.headline}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {a.keyQuotesOrSummary}
                  </p>
                  <a
                    href={a.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#1E293B] underline decoration-[#D97706] decoration-2 underline-offset-2 hover:text-[#334155]"
                  >
                    Source: {a.sourceName}
                    <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                </article>
              </li>
            ))}
            {activities.length === 0 && <EmptyState text="No verified activity logged yet." />}
          </ol>
        </section>
      )}

      {/* ════════ TAB: TRACK RECORD ════════ */}
      {tab === "record" && (
        <section role="tabpanel" className="mt-4" aria-label="Track record">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Achievements column */}
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/40">
              <header className="flex items-center justify-between border-b border-emerald-200 bg-emerald-100/70 px-4 py-2.5">
                <h2 className="flex items-center gap-2 font-serif text-sm font-black text-emerald-900 sm:text-base">
                  <BadgeCheck className="h-5 w-5" aria-hidden />
                  Documented achievements &amp; support
                </h2>
                <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-black text-white">
                  {achievements.length}
                </span>
              </header>
              <div className="grid gap-3 p-3">
                {achievements.map((t) => (
                  <RecordCard key={t.id} item={t} tone="emerald" />
                ))}
                {achievements.length === 0 && <EmptyState text="No documented achievements logged yet." />}
              </div>
            </div>
            {/* Criticisms column */}
            <div className="overflow-hidden rounded-2xl border border-orange-200 bg-orange-50/40">
              <header className="flex items-center justify-between border-b border-orange-200 bg-orange-100/70 px-4 py-2.5">
                <h2 className="flex items-center gap-2 font-serif text-sm font-black text-orange-900 sm:text-base">
                  <AlertTriangle className="h-5 w-5" aria-hidden />
                  Documented criticisms &amp; challenges
                </h2>
                <span className="rounded-full bg-orange-700 px-2 py-0.5 text-[10px] font-black text-white">
                  {criticisms.length}
                </span>
              </header>
              <div className="grid gap-3 p-3">
                {criticisms.map((t) => (
                  <RecordCard key={t.id} item={t} tone="orange" />
                ))}
                {criticisms.length === 0 && <EmptyState text="No documented criticisms logged yet." />}
              </div>
            </div>
          </div>

          {/* Policy pledges */}
          {pledges.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <header className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <Quote className="h-5 w-5 text-slate-500" aria-hidden />
                <h2 className="font-serif text-sm font-black text-slate-800 sm:text-base">
                  Policy pledges — candidate statements, not verified facts
                </h2>
              </header>
              <div className="grid gap-3 p-3 sm:grid-cols-2">
                {pledges.map((t) => (
                  <RecordCard key={t.id} item={t} tone="slate" />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ════════ TAB: CASES & DISPUTES ════════ */}
      {tab === "cases" && (
        <section role="tabpanel" className="mt-4" aria-label="Cases and disputes">
          <div className="grid gap-4 lg:grid-cols-2">
            {cases.map((c) => (
              <article
                key={c.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${caseStatusTone(c.status)}`}>
                    <Gavel className="h-3.5 w-3.5" aria-hidden />
                    {c.status}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Updated {dbDateLabel(c.lastUpdated, { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-base leading-snug font-bold text-slate-900">
                  {c.caseTitle}
                </h3>
                <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-slate-600">
                  <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E293B]" aria-hidden />
                  {c.courtName}
                </p>
                {c.caseNumber && (
                  <p className="mt-1 rounded-md bg-slate-100 px-2 py-1 font-mono text-[9px] leading-snug text-slate-600">
                    {c.caseNumber}
                  </p>
                )}
                <p className="mt-2 text-xs leading-relaxed text-slate-700">{c.summary}</p>
                <a
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#1E293B] px-3 py-1.5 text-[11px] font-bold text-[#1E293B] transition-colors hover:bg-[#1E293B] hover:text-[#F8FAFC]"
                >
                  Read source / judgment
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </article>
            ))}
            {cases.length === 0 && (
              <EmptyState text="No court cases or formal disputes on file for this leader." ok />
            )}
          </div>
        </section>
      )}

      {/* ════════ TAB: CAMPAIGN TRAIL & EVENTS ════════ */}
      {tab === "trail" && (
        <CampaignTrail slug={leader.slug} events={campaignEvents} activeTab={trailTab} />
      )}

      {/* ════════ TAB: RUMOURS & FACT-CHECKS (quarantined) ════════ */}
      {tab === "rumours" && (
        <section role="tabpanel" className="mt-4" aria-label="Rumours and fact-checks">
          <div
            role="alert"
            className="overflow-hidden rounded-2xl border-2 border-red-400 shadow-sm"
          >
            <div className="hazard-stripes h-2.5" aria-hidden />
            <div className="flex items-start gap-3 bg-red-50 px-4 py-4 sm:px-5">
              <TriangleAlert className="mt-0.5 h-7 w-7 shrink-0 text-red-600" aria-hidden />
              <div>
                <h2 className="font-serif text-base font-black uppercase leading-snug tracking-tight text-red-800 sm:text-lg">
                  Unverified Claims &amp; Rumours — Not Confirmed Facts
                </h2>
                <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-red-900 sm:text-xs">
                  Everything below is an <strong>allegation under review</strong>, not an established fact.
                  Status tags show where each claim stands today. This tab is excluded from search-engine
                  indexing (<code className="rounded bg-red-100 px-1">noindex,nofollow</code>) so unverified
                  material is never surfaced as proof. If you have evidence — either way —{" "}
                  <Link href="/submit-tip" className="font-bold underline underline-offset-2">
                    submit it with a source URL
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {rumours.map((r) => (
              <article
                key={r.id}
                className="flex flex-col rounded-2xl border border-dashed border-red-300 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${rumourStatusTone(r.status)}`}>
                    {r.status}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Spotted {dbDateLabel(r.dateSpotted, { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold leading-snug text-slate-900">“{r.claimText}”</p>
                {r.factCheckNote && (
                  <div className="mt-2 rounded-lg bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-700">
                    <span className="font-black uppercase tracking-wide text-slate-500">Fact-check note: </span>
                    {r.factCheckNote}
                  </div>
                )}
                {r.sourceUrl && (
                  <a
                    href={r.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-2 inline-flex w-fit items-center gap-1 text-[10px] font-bold text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-slate-800"
                  >
                    Related reporting <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </article>
            ))}
            {rumours.length === 0 && <EmptyState text="No rumours currently tracked for this leader." />}
          </div>
        </section>
      )}

      <CareerAuditReport leader={leader} track={track} cases={cases} />

      <p className="mt-6 text-center text-[10px] font-medium text-slate-400">
        Profile compiled 30 Dec 2026 · See something wrong?{" "}
        <Link href={`/submit-tip?leader=${leader.slug}`} className="font-bold text-[#1E293B] hover:underline">
          Submit a correction with evidence
        </Link>
      </p>
    </div>
  );
}

function RecordCard({
  item,
  tone,
}: {
  item: {
    id: number;
    title: string;
    summary: string;
    sourceName: string;
    sourceUrl: string;
    itemDate: string;
    verificationStatus: string;
  };
  tone: "emerald" | "orange" | "slate";
}) {
  const border =
    tone === "emerald" ? "border-emerald-200" : tone === "orange" ? "border-orange-200" : "border-slate-200";
  return (
    <article className={`flex flex-col rounded-xl border ${border} bg-white p-3.5`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-wide ${verificationStatusTone(item.verificationStatus)}`}>
          {item.verificationStatus}
        </span>
        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
          {parseDbDate(item.itemDate)?.getFullYear() ?? ""}
        </span>
      </div>
      <h3 className="mt-1.5 text-[13px] leading-snug font-extrabold text-slate-900">
        {item.title}
      </h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{item.summary}</p>
      <a
        href={item.sourceUrl}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="mt-2 inline-flex w-fit items-center gap-1 text-[10px] font-bold text-[#1E293B] underline decoration-[#D97706] decoration-2 underline-offset-2 hover:text-[#334155]"
      >
        {item.sourceName}
        <ExternalLink className="h-3 w-3" aria-hidden />
      </a>
    </article>
  );
}

function ActivityTypePill({ type }: { type: string }) {
  const map: Record<string, { icon: typeof Mic2; cls: string }> = {
    Speech: { icon: Mic2, cls: "bg-[#1E293B] text-[#F8FAFC]" },
    Rally: { icon: Users, cls: "bg-amber-600 text-white" },
    "Parliament / Official Action": { icon: Landmark, cls: "bg-sky-700 text-white" },
    "Media Interview": { icon: Newspaper, cls: "bg-slate-700 text-white" },
  };
  const { icon: Icon, cls } = map[type] ?? { icon: Megaphone, cls: "bg-slate-600 text-white" };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wide ${cls}`}>
      <Icon className="h-3 w-3" aria-hidden />
      {type}
    </span>
  );
}

function EmptyState({ text, ok = false }: { text: string; ok?: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
      {ok ? (
        <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" aria-hidden />
      ) : (
        <ShieldCheck className="mx-auto h-6 w-6 text-slate-300" aria-hidden />
      )}
      <p className="mt-2 text-xs font-semibold text-slate-500">{text}</p>
    </div>
  );
}
