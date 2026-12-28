"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ChevronDown, Vote } from "lucide-react";
import { KENYAN_COUNTIES } from "@/lib/locations";

export default function BallotSelector({
  county,
  constituency,
  ward,
}: {
  county: string;
  constituency: string;
  ward: string;
}) {
  const router = useRouter();
  const countyObj = KENYAN_COUNTIES.find((c) => c.name === county);
  const constituencyObj = countyObj?.constituencies.find((c) => c.name === constituency);
  const wardsLoaded = (constituencyObj?.wards.length ?? 0) > 0;

  const push = useCallback(
    (next: { county?: string; constituency?: string; ward?: string }) => {
      const params = new URLSearchParams();
      const merged = {
        county: next.county ?? county,
        constituency: next.constituency ?? constituency,
        ward: next.ward ?? ward,
      };
      if (merged.county) params.set("county", merged.county);
      if (merged.constituency) params.set("constituency", merged.constituency);
      if (merged.ward) params.set("ward", merged.ward);
      router.push(`/ballot?${params.toString()}`, { scroll: false });
    },
    [router, county, constituency, ward]
  );

  const selectCls =
    "w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3 pr-9 text-sm font-semibold text-slate-800 outline-none focus:border-[#1E293B] focus:ring-2 focus:ring-[#1E293B]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

  const Wrap = ({ children }: { children: React.ReactNode }) => (
    <div className="relative">
      {children}
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
    </div>
  );

  return (
    <div
      className="rounded-2xl border border-[#1E293B]/25 bg-white p-4 shadow-md sm:p-5"
      role="region"
      aria-label="Choose your polling area"
    >
      <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#1E293B]">
        <Vote className="h-4 w-4" aria-hidden />
        1 · Pick your polling area
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <Wrap>
          <select aria-label="County" className={selectCls} value={county} onChange={(e) => push({ county: e.target.value, constituency: "", ward: "" })}>
            <option value="">Select county…</option>
            {KENYAN_COUNTIES.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </Wrap>
        <Wrap>
          <select
            aria-label="Constituency"
            className={selectCls}
            value={constituency}
            disabled={!countyObj}
            onChange={(e) => push({ constituency: e.target.value, ward: "" })}
          >
            {!countyObj && <option value="">Select county first…</option>}
            {countyObj && <option value="">Select constituency…</option>}
            {countyObj?.constituencies.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </Wrap>
        <Wrap>
          <select
            aria-label="Ward"
            className={selectCls}
            value={ward}
            disabled={!constituencyObj}
            onChange={(e) => push({ ward: e.target.value })}
          >
            {!constituencyObj && <option value="">Select constituency first…</option>}
            {constituencyObj && !wardsLoaded && <option value="">Ward list pending IEBC import…</option>}
            {constituencyObj && wardsLoaded && <option value="">Select ward…</option>}
            {constituencyObj?.wards.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </Wrap>
      </div>
      {constituencyObj && !wardsLoaded && (
        <p className="mt-2 text-[10px] font-semibold text-amber-800">
          Ward names for {constituencyObj.name} Constituency are pending IEBC gazetteer verification and will not
          affect the MCA race below — it will populate once the county import lands. Meanwhile the MP, county
          and presidential races are fully shown.
        </p>
      )}
    </div>
  );
}
