import type { Metadata } from "next";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Scale,
  CalendarClock,
  Flag,
  FileText,
  Gavel,
  Eye,
  Vote,
  MapPin,
} from "lucide-react";
import { getDirectoryStats, getRecentActivity } from "@/lib/queries";
import LeaderDirectory from "@/components/LeaderDirectory";
import Ticker from "@/components/Ticker";
import { DISCLAIMER_EN, ELECTION_DATE, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Know Your Leader — Kenya 2027: President to MCA, With Sources",
  description:
    "Independent, source-linked profiles for all six elective levels of Kenya's 2027 General Election — President, Governor, Senator, Woman Representative, MP and MCA — across all 47 counties, 290 constituencies and 1,450 wards.",
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

function daysUntilElection(): number {
  const target = new Date(ELECTION_DATE + "T00:00:00+03:00").getTime();
  return Math.max(0, Math.ceil((target - Date.now()) / 86_400_000));
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = pick(sp.q);
  const county = pick(sp.county);

  const [activity, stats] = await Promise.all([
    getRecentActivity(8),
    getDirectoryStats(),
  ]);
  const days = daysUntilElection();

  const tickerItems = activity.map(({ activity: a, leader }) => ({
    headline: a.headline,
    leaderName: leader.fullName.replace(/^(Dr|Hon)\.?\s*/, ""),
    leaderSlug: leader.slug,
    date: a.activityDate,
  }));

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Know Your Leader — Kenya 2027",
    url: SITE_URL,
    description: DISCLAIMER_EN,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const ballotHref = county ? `/ballot?county=${encodeURIComponent(county)}` : "/ballot";

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />

      {/* ════════ HERO ════════ */}
      <section className="relative overflow-hidden border-b border-[#0f3d2e]/20 bg-[#0f3d2e] text-[#f5f1e6]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, #e9c767 0, transparent 32%), radial-gradient(circle at 85% 80%, #155136 0, transparent 45%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-14">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#e9c767]/40 bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#e9c767] sm:text-[11px]">
              <Flag className="h-3.5 w-3.5" aria-hidden />
              Kenya 2027 · All 6 elective levels · All 47 counties
            </p>
            <h1 className="mt-4 font-serif text-[2.1rem] leading-[1.08] font-black tracking-tight text-[#fdfcf8] sm:text-5xl xl:text-6xl">
              Every aspirant.<br />
              <span className="text-[#e9c767]">Every ward.</span><br />
              Every source.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#d7d2c4] sm:text-base">
              The independent, source-linked record for <strong className="text-[#f5f1e6]">President, Governor, Senator,
              Woman Representative, MP and MCA</strong> — 290 constituencies, 1,450 wards. Free, non-partisan, no login.
            </p>

            {/* Search (GET form — works without JS) */}
            <form action="/" method="get" className="mt-6" role="search">
              <label htmlFor="q" className="sr-only">
                Search leaders
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white p-2 shadow-lg">
                <Search className="ml-1 h-5 w-5 shrink-0 text-slate-400" aria-hidden />
                <input
                  id="q"
                  name="q"
                  defaultValue={q}
                  placeholder="Search leaders, parties, counties, wards…"
                  autoComplete="off"
                  className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#0f3d2e] px-4 py-2.5 text-xs font-bold text-[#f5f1e6] hover:bg-[#155136] sm:text-sm"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href={ballotHref}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black uppercase tracking-wide text-amber-950 shadow-md transition-transform hover:-translate-y-0.5 hover:bg-amber-300 sm:text-sm"
              >
                <Vote className="h-4 w-4" aria-hidden />
                View my complete 2027 ballot
              </Link>
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-[#f5f1e6] hover:bg-white/10 sm:text-sm"
              >
                <Scale className="h-4 w-4" aria-hidden />
                Compare aspirants
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-bold text-[#d7d2c4]">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden /> Non-partisan
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <Scale className="h-3.5 w-3.5 text-[#e9c767]" aria-hidden /> Source-verified
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <Eye className="h-3.5 w-3.5 text-sky-300" aria-hidden /> No login, ever
              </span>
            </div>
          </div>

          {/* Election countdown card */}
          <aside className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#e9c767]/30 bg-[#0b3325] p-5 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#e9c767]">
                  Countdown to 10 Aug 2027
                </p>
                <CalendarClock className="h-5 w-5 text-[#e9c767]" aria-hidden />
              </div>
              <div className="mt-4 flex items-end gap-3">
                <p className="font-serif text-6xl leading-none font-black text-[#fdfcf8] tabular-nums sm:text-7xl">
                  {days}
                </p>
                <p className="mb-1 text-xs font-bold uppercase leading-tight tracking-wider text-[#b9c4b8]">
                  days<br />left
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 text-center sm:grid-cols-4">
                <Stat value={String(stats.leaderCount)} label="Leaders tracked" />
                <Stat value={String(stats.sourcesCited)} label="Sources cited" />
                <Stat value="290" label="Constituencies" />
                <Stat value="1,450" label="Wards covered" />
              </div>
              <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-[#8fa896]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                Pick your county → constituency → ward below and see every race on your ballot — from
                President to MCA. Ward lists live for Nairobi &amp; Uasin Gishu; the rest roll out county-by-county.
              </p>
            </div>
          </aside>
        </div>

        {/* Ticker */}
        <div className="relative mx-auto max-w-6xl px-3 pb-4 sm:px-4">
          <Ticker items={tickerItems} />
        </div>
      </section>

      {/* ════════ DIRECTORY + LOCATION FILTERS ════════ */}
      <LeaderDirectory
        searchParams={sp}
        basePath="/"
        heading="Tracked aspirants & officeholders"
        subheading="President · Governor · Senator · Woman Representative · MP · MCA"
      />

      {/* ════════ METHODOLOGY STRIP ════════ */}
      <section className="mx-auto max-w-6xl px-3 pb-4 sm:px-4">
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-[11px] leading-relaxed text-slate-600 sm:grid-cols-3 sm:p-5 sm:text-xs">
          <Method
            icon={<FileText className="h-4 w-4 text-[#0f3d2e]" aria-hidden />}
            title="1 · Every claim is sourced"
            body="Track record, cases and rumours each carry a named outlet or court reference you can open and check yourself."
          />
          <Method
            icon={<Gavel className="h-4 w-4 text-amber-600" aria-hidden />}
            title="2 · Disputes shown, endemic fraud excluded"
            body="Active cases and disputed items carry an amber badge. Rumours live in a quarantined, non-indexed tab — never on the front page."
          />
          <Method
            icon={<ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden />}
            title="3 · Right of reply built in"
            body="Campaign teams and citizens can submit corrections or right-of-reply notes with a mandatory source URL — reviewed before publication."
          />
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-[#0f3d2e] px-2 py-3">
      <p className="font-serif text-2xl font-black tabular-nums text-[#f5f1e6] sm:text-3xl">{value}</p>
      <p className="mt-0.5 text-[8px] font-bold uppercase leading-tight tracking-wider text-[#b9c4b8] sm:text-[9px]">
        {label}
      </p>
    </div>
  );
}

function Method({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-2.5">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
        {icon}
      </div>
      <div>
        <p className="font-serif text-xs font-black text-slate-900 sm:text-sm">{title}</p>
        <p className="mt-1">{body}</p>
      </div>
    </div>
  );
}
