import Link from "next/link";
import { CalendarDays, ExternalLink, MapPin, Megaphone, CalendarClock } from "lucide-react";
import type { CampaignEvent } from "@/db/schema";
import { countyNameForCode } from "@/lib/county-codes";
import {
  HAPPENED_STATUSES,
  UPCOMING_STATUSES,
  eventStatusLabel,
  eventStatusTone,
} from "@/lib/media";
import { dbDateLabel, dbDateString } from "@/lib/meta";

export type TrailTab = "happened" | "upcoming";

export function parseTrailTab(v: string | undefined): TrailTab {
  return v === "upcoming" ? "upcoming" : "happened";
}

export default function CampaignTrail({
  slug,
  events,
  activeTab,
}: {
  slug: string;
  events: CampaignEvent[];
  activeTab: TrailTab;
}) {
  // Only verified events are ever shown on the public profile. Tolerate a
  // missing/unseeded relation (null/undefined/non-array) as "no events".
  const safeEvents = Array.isArray(events) ? events.filter(Boolean) : [];
  const verified = safeEvents.filter((e) => e.verificationStatus === "verified");
  const happened = verified.filter((e) => HAPPENED_STATUSES.includes(e.status as never));
  const upcoming = verified.filter((e) => UPCOMING_STATUSES.includes(e.status as never));
  const list = activeTab === "happened" ? happened : upcoming;

  const tabs: { key: TrailTab; label: string; count: number; icon: typeof CalendarDays }[] = [
    { key: "happened", label: "Happened", count: happened.length, icon: CalendarDays },
    { key: "upcoming", label: "Upcoming", count: upcoming.length, icon: CalendarClock },
  ];

  return (
    <section role="tabpanel" className="mt-4" aria-label="Campaign Trail & Events">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-lg font-black text-slate-900">
              <Megaphone className="h-5 w-5 text-[#1E293B]" aria-hidden />
              Campaign Trail &amp; Events
            </h2>
            <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-slate-600">
              Rallies, town halls and tours with a source link. Only independently verified events are listed;
              pending items are held back until checked.
            </p>
          </div>
        </div>

        <div className="mt-3 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1" role="tablist" aria-label="Trail views">
          {tabs.map(({ key, label, count, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <Link
                key={key}
                role="tab"
                aria-selected={active}
                href={`/leaders/${slug}?tab=trail&trail=${key}`}
                scroll={false}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  active ? "bg-[#1E293B] text-[#F8FAFC] shadow" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {label}
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${active ? "bg-white/20" : "bg-slate-200 text-slate-600"}`}>
                  {count}
                </span>
              </Link>
            );
          })}
        </div>

        <ol className="mt-4 space-y-3">
          {list.map((ev) => {
            const county = countyNameForCode(ev.countyCode);
            const date = dbDateLabel(ev.eventDate, {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            return (
              <li key={ev.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-wide ${eventStatusTone(ev.status)}`}>
                      {eventStatusLabel(ev.status)}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">{ev.eventType}</span>
                  </div>
                  <time dateTime={dbDateString(ev.eventDate)} className="text-[10px] font-bold text-slate-500">
                    {date}
                  </time>
                </div>
                <h3 className="mt-1.5 text-[13px] leading-snug font-extrabold text-slate-900">{ev.title}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
                  {county && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" aria-hidden />
                      {county} County
                    </span>
                  )}
                  {ev.venue && <span>{ev.venue}</span>}
                </p>
                {ev.summary && <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{ev.summary}</p>}
                {ev.sourceUrl && (
                  <a
                    href={ev.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-2 inline-flex w-fit items-center gap-1 text-[10px] font-bold text-[#1E293B] underline decoration-[#D97706] decoration-2 underline-offset-2 hover:text-[#334155]"
                  >
                    Source
                    <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </li>
            );
          })}
        </ol>

        {list.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <Megaphone className="mx-auto h-6 w-6 text-slate-300" aria-hidden />
            <p className="mt-2 text-xs font-semibold text-slate-500">
              {activeTab === "happened"
                ? "No verified past campaign events on file yet."
                : "No verified upcoming campaign events on file yet."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
