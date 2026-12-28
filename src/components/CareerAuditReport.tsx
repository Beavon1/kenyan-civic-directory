import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Scale,
  MessageSquare,
} from "lucide-react";
import type { CourtCase, Leader, TrackRecordItem } from "@/db/schema";

interface CareerAuditReportProps {
  leader: Leader;
  track: TrackRecordItem[];
  cases: CourtCase[];
}

export default function CareerAuditReport({
  leader,
  track,
  cases,
}: CareerAuditReportProps) {
  // Tolerate null/missing relations (unseeded DB) instead of crashing SSR.
  const safeTrack = Array.isArray(track) ? track.filter(Boolean) : [];
  const safeCases = Array.isArray(cases) ? cases.filter(Boolean) : [];
  const careerTimeline = Array.isArray(leader?.careerTimeline)
    ? leader.careerTimeline.filter(Boolean)
    : [];
  const hits = safeTrack.filter((t) => t.type === "positive_achievement");
  const misses = safeTrack.filter((t) => t.type === "criticism_controversy");
  const cleanName = (typeof leader?.fullName === "string" ? leader.fullName : "").replace(
    /^(Dr|Hon)\.?\s*/,
    ""
  );

  return (
    <section
      aria-labelledby="career-audit-heading"
      className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
            Independent Review
          </p>
          <h2
            id="career-audit-heading"
            className="mt-0.5 font-serif text-xl font-black text-[#1E293B] sm:text-2xl"
          >
            Career Audit Report — {cleanName}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D9488]/30 bg-[#0D9488]/10 px-3 py-1 text-[#0F766E]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            {hits.length} Verified Hit{hits.length === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-1 text-[#B91C1C]">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
            {misses.length + safeCases.length} Flag{misses.length + safeCases.length === 1 ? "" : "s"} &amp; Cases
          </span>
        </div>
      </div>

      {/* 1. Chronological offices held */}
      <div className="mt-6">
        <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-[#334155]">
          <Briefcase className="h-4 w-4 text-[#1E293B]" aria-hidden />
          Chronological Offices Held
        </h3>
        {careerTimeline.length === 0 ? (
          <p className="mt-2 text-sm text-[#64748B]">
            No verified chronological offices recorded yet.
          </p>
        ) : (
          <ol className="mt-3 space-y-2.5 border-l-2 border-[#E2E8F0] pl-4">
            {careerTimeline.map((entry, idx) => (
              <li key={`${entry.role}-${idx}`} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#1E293B]"
                />
                <p className="text-sm font-bold text-[#1E293B]">{entry.role}</p>
                <p className="text-xs font-medium text-[#64748B]">{entry.years}</p>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* 2. Verified Hits & 3. Misses / Audit Flags */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Verified Hits */}
        <div className="rounded-xl border border-[#0D9488]/25 bg-[#F0FDFA]/60 p-4">
          <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-[#0F766E]">
            <CheckCircle2 className="h-4 w-4 text-[#0D9488]" aria-hidden />
            Verified Hits
          </h3>
          <p className="mt-1 text-xs text-[#475569]">
            Delivered bills, completed projects, and verified public milestones.
          </p>
          {hits.length === 0 ? (
            <p className="mt-3 text-xs italic text-[#64748B]">
              No verified hit entries published yet for this profile.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {hits.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-[#1E293B]">{item.title}</p>
                    <span className="shrink-0 rounded-full bg-[#0D9488]/10 px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                      {item.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#475569]">{item.summary}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                    <span>{item.itemDate}</span>
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0F766E] hover:underline"
                      >
                        {item.sourceName}
                        <ExternalLink className="h-3 w-3" aria-hidden />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Misses & Audit Flags */}
        <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 p-4">
          <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-[#B91C1C]">
            <AlertTriangle className="h-4 w-4 text-[#DC2626]" aria-hidden />
            Misses &amp; Audit Flags
          </h3>
          <p className="mt-1 text-xs text-[#475569]">
            Stalled pledges, Auditor-General queries, and documented court rulings.
          </p>
          {misses.length === 0 && safeCases.length === 0 ? (
            <p className="mt-3 text-xs italic text-[#64748B]">
              No audit flags or active court filings published yet for this profile.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {misses.map((item) => (
                <li
                  key={`miss-${item.id}`}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-[#1E293B]">{item.title}</p>
                    <span className="shrink-0 rounded-full bg-[#DC2626]/10 px-2 py-0.5 text-[10px] font-bold text-[#B91C1C]">
                      {item.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#475569]">{item.summary}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                    <span>{item.itemDate}</span>
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#B91C1C] hover:underline"
                      >
                        {item.sourceName}
                        <ExternalLink className="h-3 w-3" aria-hidden />
                      </a>
                    )}
                  </div>
                </li>
              ))}
              {safeCases.map((c) => (
                <li
                  key={`case-${c.id}`}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-bold text-[#1E293B]">
                      <Scale className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" aria-hidden />
                      {c.caseTitle}
                    </p>
                    <span className="shrink-0 rounded-full bg-[#D97706]/15 px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[#64748B]">
                    {c.courtName}
                    {c.caseNumber ? ` · ${c.caseNumber}` : ""}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#475569]">{c.summary}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                    <span>Updated {c.lastUpdated}</span>
                    {c.sourceUrl && (
                      <a
                        href={c.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#B91C1C] hover:underline"
                      >
                        Court / News Source
                        <ExternalLink className="h-3 w-3" aria-hidden />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 4. Right of Reply / Official Context */}
      <div className="mt-6 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden />
            <div>
              <h3 className="text-sm font-black text-[#1E293B]">
                Right of Reply / Official Context
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                In keeping with non-partisan civic reporting, {cleanName}&apos;s office, legal
                counsel, or members of the public may submit official clarifications, gazette
                documents, or updated court rulings. Verified responses are published here with
                equal prominence.
              </p>
            </div>
          </div>
          <Link
            href={`/submit-tip?leader=${encodeURIComponent(leader?.slug ?? "")}&type=Correction`}
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#B45309] bg-white px-3.5 py-2 text-xs font-bold text-[#B45309] transition-colors hover:bg-[#B45309] hover:text-white"
          >
            Submit Official Response
          </Link>
        </div>
      </div>
    </section>
  );
}
