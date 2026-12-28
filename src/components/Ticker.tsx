"use client";

import Link from "next/link";
import { Radio } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export interface TickerItem {
  headline: string;
  leaderName: string;
  leaderSlug: string;
  date: string;
}

export default function Ticker({ items }: { items: TickerItem[] }) {
  const { t } = useLanguage();
  if (items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div
      className="flex items-stretch overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100 shadow-sm"
      aria-label={t("today_activity")}
    >
      <div className="flex shrink-0 items-center gap-1.5 bg-[#1E293B] px-2.5 py-2 sm:px-4">
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
        </span>
        <span className="max-w-16 text-[9px] leading-tight font-black uppercase tracking-wider text-[#F8FAFC] sm:max-w-none sm:text-[10px]">
          {t("today_activity")}
        </span>
      </div>
      <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
        <div className="animate-marquee flex w-max items-center whitespace-nowrap">
          {doubled.map((item, i) => (
            <Link
              key={i}
              href={`/leaders/${item.leaderSlug}?tab=feed`}
              className="mx-4 inline-flex items-center gap-2 text-[11px] font-medium text-slate-200 transition-colors hover:text-white sm:text-xs"
            >
              <Radio className="h-3 w-3 shrink-0 text-[#D97706]" aria-hidden />
              <span className="text-[#D97706]">{item.leaderName}</span>
              <span aria-hidden>·</span>
              {item.headline}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
