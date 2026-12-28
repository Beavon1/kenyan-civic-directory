import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  ExternalLink,
  Megaphone,
  Mic2,
  Users,
  Landmark,
  Newspaper,
  Filter,
} from "lucide-react";
import { getAllActivity, getLeaderOptions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daily Feed — What Kenya 2027 Aspirants Did, Said & Did Today",
  description:
    "Chronological, source-linked feed of speeches, rallies, parliamentary actions and media interviews by Kenya's 2027 presidential aspirants — updated from public reporting.",
  alternates: { canonical: "/daily-feed" },
};

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

const TYPE_ICONS = {
  Speech: Mic2,
  Rally: Users,
  "Parliament / Official Action": Landmark,
  "Media Interview": Newspaper,
} as const;

export default async function DailyFeedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const leader = pick(sp.leader);

  const [rows, options] = await Promise.all([getAllActivity(), getLeaderOptions()]);
  const filtered = leader ? rows.filter((r) => r.leader.slug === leader) : rows;

  // Group by date for clear chronological scanning
  const groups: { date: string; items: typeof filtered }[] = [];
  for (const row of filtered) {
    const d = row.activity.activityDate;
    const last = groups[groups.length - 1];
    if (last && last.date === d) last.items.push(row);
    else groups.push({ date: d, items: [row] });
  }

  return (
    <div className="mx-auto max-w-4xl px-3 py-6 sm:px-4 sm:py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-[#1E293B]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Home
        </Link>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1E293B]">
            Verified activity wire
          </p>
          <h1 className="mt-1 font-serif text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Daily Feed
          </h1>
          <p className="mt-1 max-w-lg text-xs leading-relaxed text-slate-600 sm:text-sm">
            Speeches, rallies, official actions and interviews — chronological, sourced, and
            filterable by leader. New items appear after source review.
          </p>
        </div>
        <form action="/daily-feed" method="get" className="flex items-center gap-2">
          <label htmlFor="leader" className="sr-only">
            Filter by leader
          </label>
          <select
            id="leader"
            name="leader"
            defaultValue={leader}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E293B]"
          >
            <option value="">All leaders</option>
            {options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E293B] text-[#F8FAFC] hover:bg-[#334155]"
            aria-label="Apply filter"
          >
            <Filter className="h-4 w-4" aria-hidden />
          </button>
        </form>
      </div>

      <p className="mt-3 text-[11px] font-semibold text-slate-500">
        {filtered.length} verified {filtered.length === 1 ? "entry" : "entries"}
        {leader ? " for this leader" : " across all tracked leaders"}
      </p>

      {groups.map((group) => (
        <section key={group.date} className="mt-5">
          <h2 className="sticky top-[92px] z-20 -mx-3 border-y border-slate-200 bg-[#f7f6f3]/95 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-slate-600 backdrop-blur sm:top-[100px] sm:-mx-4 sm:px-4">
            {new Date(group.date + "T00:00:00Z").toLocaleDateString("en-KE", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h2>
          <ol className="mt-3 grid gap-3">
            {group.items.map(({ activity: a, leader: l }) => {
              const Icon = TYPE_ICONS[a.activityType as keyof typeof TYPE_ICONS] ?? Megaphone;
              return (
                <li
                  key={a.id}
                  className="grid grid-cols-[auto_1fr] gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E293B]/10">
                    <Icon className="h-5 w-5 text-[#1E293B]" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[9px] font-black uppercase tracking-wider">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                        {a.activityType}
                      </span>
                      <Link
                        href={`/leaders/${l.slug}`}
                        className="text-[#1E293B] hover:underline"
                      >
                        {l.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-semibold normal-case tracking-normal text-slate-500">
                        <MapPin className="h-3 w-3" aria-hidden />
                        {a.location}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-base leading-snug font-bold text-slate-900">
                      {a.headline}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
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
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      {filtered.length === 0 && (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Nothing logged for this leader yet.{" "}
          <Link href="/submit-tip" className="font-bold text-[#1E293B] hover:underline">
            Submit an update with a source
          </Link>
          .
        </p>
      )}

      <p className="mt-6 text-center text-[10px] font-medium text-slate-400">
        Every entry requires a named public source before publication · Unreviewed tips never appear here
      </p>
    </div>
  );
}
