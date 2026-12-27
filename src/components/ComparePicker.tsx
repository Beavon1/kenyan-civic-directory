"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Check, Scale } from "lucide-react";
import { initialsOf, avatarHue } from "@/lib/meta";

export interface PickerLeader {
  slug: string;
  fullName: string;
}

export default function ComparePicker({
  leaders,
  selected,
}: {
  leaders: PickerLeader[];
  selected: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const toggle = useCallback(
    (slug: string) => {
      const set = new Set(selected);
      if (set.has(slug)) {
        set.delete(slug);
      } else {
        if (set.size >= 3) return; // hard cap of 3
        set.add(slug);
      }
      const next = leaders.filter((l) => set.has(l.slug)).map((l) => l.slug);
      const params = new URLSearchParams(searchParams.toString());
      if (next.length) params.set("leaders", next.join(","));
      else params.delete("leaders");
      router.replace(`/compare?${params.toString()}`, { scroll: false });
    },
    [leaders, router, searchParams, selected]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
        <Scale className="h-4 w-4 text-[#0f3d2e]" aria-hidden />
        Pick 2–3 leaders to compare ({selected.length}/3 selected)
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {leaders.map((l) => {
          const active = selected.includes(l.slug);
          const disabled = !active && selected.length >= 3;
          return (
            <button
              key={l.slug}
              onClick={() => toggle(l.slug)}
              aria-pressed={active}
              disabled={disabled}
              className={`inline-flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-[11px] font-bold transition-all ${
                active
                  ? "border-[#0f3d2e] bg-[#0f3d2e] text-[#f5f1e6] shadow"
                  : disabled
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                    : "border-slate-300 bg-white text-slate-700 hover:border-[#0f3d2e] hover:text-[#0f3d2e]"
              }`}
            >
              <span
                aria-hidden
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-black text-[#f5f1e6] ${avatarHue(l.slug)}`}
              >
                {initialsOf(l.fullName)}
              </span>
              {l.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
              {active && <Check className="h-3.5 w-3.5" aria-hidden />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
