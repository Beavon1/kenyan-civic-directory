"use client";

import Link from "next/link";
import {
  CalendarCheck2,
  Flag,
  ShieldCheck,
  Scale,
  ArrowRight,
  Megaphone,
  XCircle,
} from "lucide-react";
import type { LeaderCardData } from "@/lib/queries";
import {
  avatarHue,
  bidStatusTone,
  initialsOf,
  tierClasses,
  tierDot,
} from "@/lib/meta";
import ElectoralBadges from "@/components/ElectoralBadges";
import { useLanguage } from "@/lib/i18n";

export default function LeaderCard({ card }: { card: LeaderCardData }) {
  const { t } = useLanguage();
  const { leader, tier, verifiedCount, activeCaseCount, rumourCount, latestActivity } = card;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#1E293B]/30 hover:shadow-lg sm:p-5">
      <div className="flex items-start gap-3">
        <div
          aria-hidden
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-black text-[#F8FAFC] ${avatarHue(
            leader.slug
          )} sm:h-16 sm:w-16`}
        >
          {initialsOf(leader.fullName)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${bidStatusTone(
                leader.bidStatus
              )}`}
            >
              {leader.bidStatus}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${tierClasses(
                tier
              )}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${tierDot(tier)}`} aria-hidden />
              {tier === "verified" ? t("badge_verified") : t("badge_caution")}
            </span>
          </div>
          <h3 className="mt-1.5 font-serif text-lg leading-snug font-black text-slate-900">
            <Link
              href={`/leaders/${leader.slug}`}
              className="hover:text-[#1E293B] hover:underline underline-offset-2"
            >
              {leader.fullName}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Flag className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">{leader.partyOrMovement}</span>
          </p>
        </div>
      </div>

      {/* CURRENTLY vs VYING FOR 2027 badges */}
      <div className="mt-2.5">
        <ElectoralBadges leader={leader} variant="card" />
      </div>

      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
        {leader.bioSummary}
      </p>

      {latestActivity && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-slate-50 px-2 py-1.5 text-[10px] leading-snug text-slate-600">
          <Megaphone className="mt-0.5 h-3 w-3 shrink-0 text-[#1E293B]" aria-hidden />
          <span className="line-clamp-2">
            <span className="font-bold text-slate-800">
              {new Date(latestActivity.activityDate + "T00:00:00Z").toLocaleDateString("en-KE", { day: "numeric", month: "short" })}:
            </span>{" "}
            {latestActivity.headline}
          </span>
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-500">
        <span className="inline-flex items-center gap-1" title="Paraphrased from profile track record">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden />
          {verifiedCount} verified items
        </span>
        {activeCaseCount > 0 && (
          <span className="inline-flex items-center gap-1">
            <Scale className="h-3.5 w-3.5 text-amber-600" aria-hidden />
            {activeCaseCount} live case{activeCaseCount > 1 ? "s" : ""}
          </span>
        )}
        <span title="Unverified claims under review — not facts">{rumourCount} rumours tracked</span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="flex items-center gap-1 text-[9px] font-medium uppercase tracking-wide text-slate-400">
          <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden />
          {t("verified_on")}:{" "}
          {new Date(leader.lastVerifiedDate + "T00:00:00Z").toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
        <div className="flex items-center gap-1.5">
          <Link
            href={`/compare?leaders=${leader.slug}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-[11px] font-bold text-slate-700 transition-colors hover:border-[#1E293B] hover:text-[#1E293B]"
            aria-label={`Add ${leader.fullName} to comparison`}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden />
            {t("compare")}
          </Link>
          <Link
            href={`/leaders/${leader.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#1E293B] px-2.5 py-1.5 text-[11px] font-bold text-[#F8FAFC] transition-colors hover:bg-[#334155]"
          >
            {t("view_profile")}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function EmptyDirectoryState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <XCircle className="mx-auto h-8 w-8 text-slate-300" aria-hidden />
      <p className="mt-3 font-serif text-lg font-bold text-slate-800">
        No leaders match those filters
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Try a broader area, a different seat level, or clear the filters.
      </p>
      <Link
        href="/leaders"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E293B] px-4 py-2 text-sm font-bold text-[#F8FAFC]"
      >
        <XCircle className="h-4 w-4" aria-hidden />
        Clear all filters
      </Link>
    </div>
  );
}
