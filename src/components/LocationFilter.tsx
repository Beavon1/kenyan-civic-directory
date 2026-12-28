"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ChevronDown, RotateCcw, MapPin, Vote } from "lucide-react";
import { KENYAN_COUNTIES } from "@/lib/locations";
import { SEAT_LEVELS } from "@/lib/meta";

export interface LocationFilterState {
  q: string;
  county: string;
  constituency: string;
  ward: string;
  seat: string;
  status: string;
  tier: string;
}

export default function LocationFilter({
  basePath,
  state,
}: {
  basePath: string;
  state: LocationFilterState;
}) {
  const router = useRouter();
  const { county, constituency, ward, seat, status, tier } = state;

  const countyObj = KENYAN_COUNTIES.find((c) => c.name === county);
  const constituencyObj = countyObj?.constituencies.find((c) => c.name === constituency);
  const wardsLoaded = (constituencyObj?.wards.length ?? 0) > 0;

  const push = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams();
      const merged: Record<string, string> = {
        q: state.q,
        county,
        constituency,
        ward,
        seat,
        status,
        tier,
        ...updates,
      };
      for (const [k, v] of Object.entries(merged)) {
        if (v) params.set(k, v);
      }
      const qs = params.toString();
      router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    },
    [basePath, county, constituency, ward, seat, status, tier, state.q, router]
  );

  const hasAny = Boolean(county || seat || status || tier || constituency || ward);

  const selectCls =
    "w-full appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-2.5 pr-7 text-[11px] font-semibold text-slate-800 outline-none focus:border-[#1E293B] focus:ring-2 focus:ring-[#1E293B]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 sm:text-xs";

  const SelectWrap = ({ children }: { children: React.ReactNode }) => (
    <div className="relative">
      {children}
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
        aria-hidden
      />
    </div>
  );

  return (
    <div
      className="rounded-2xl border border-[#1E293B]/20 bg-white p-3 shadow-sm sm:p-4"
      role="region"
      aria-label="Filter leaders by area, seat and status"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#1E293B]">
          <MapPin className="h-4 w-4" aria-hidden />
          My Ballot / My Area — filter by ward, seat &amp; status
        </p>
        {hasAny && (
          <button
            onClick={() => router.push(basePath, { scroll: false })}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-red-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Reset
          </button>
        )}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {/* County */}
        <SelectWrap>
          <select
            aria-label="County"
            className={selectCls}
            value={county}
            onChange={(e) => push({ county: e.target.value, constituency: "", ward: "" })}
          >
            <option value="">All 47 counties</option>
            {KENYAN_COUNTIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </SelectWrap>

        {/* Constituency */}
        <SelectWrap>
          <select
            aria-label="Constituency"
            className={selectCls}
            value={constituency}
            disabled={!countyObj}
            onChange={(e) => push({ constituency: e.target.value, ward: "" })}
          >
            {!countyObj && <option value="">Select county first…</option>}
            {countyObj && <option value="">All {countyObj.constituencies.length} constituencies</option>}
            {countyObj?.constituencies.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </SelectWrap>

        {/* Ward */}
        <SelectWrap>
          <select
            aria-label="Ward"
            className={selectCls}
            value={ward}
            disabled={!constituencyObj}
            onChange={(e) => push({ ward: e.target.value })}
          >
            {!constituencyObj && <option value="">Select constituency…</option>}
            {constituencyObj && !wardsLoaded && (
              <option value="">Ward list pending IEBC import…</option>
            )}
            {constituencyObj && wardsLoaded && (
              <option value="">All {constituencyObj.wards.length} wards</option>
            )}
            {constituencyObj?.wards.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </SelectWrap>

        {/* Seat level */}
        <SelectWrap>
          <select
            aria-label="Seat level"
            className={selectCls}
            value={seat}
            onChange={(e) => push({ seat: e.target.value })}
          >
            <option value="">All 6 seat levels</option>
            {SEAT_LEVELS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </SelectWrap>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {/* Status toggle */}
        <div
          role="group"
          aria-label="Status"
          className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-[10px] font-bold text-slate-600"
        >
          {[
            { v: "", label: "All" },
            { v: "incumbents", label: "Current incumbents" },
            { v: "aspirants", label: "2027 aspirants" },
          ].map(({ v, label }) => (
            <button
              key={v}
              aria-pressed={status === v}
              onClick={() => push({ status: v })}
              className={`rounded-md px-2.5 py-1.5 transition-colors ${
                status === v ? "bg-[#1E293B] text-[#F8FAFC] shadow-sm" : "hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Verification tier */}
        <SelectWrap>
          <select
            aria-label="Verification tier"
            className="appearance-none rounded-lg border border-slate-300 bg-white py-1.5 pl-2.5 pr-7 text-[10px] font-bold text-slate-700 outline-none focus:border-[#1E293B] sm:text-[11px]"
            value={tier}
            onChange={(e) => push({ tier: e.target.value })}
          >
            <option value="">All verification tiers</option>
            <option value="verified">● Verified Record</option>
            <option value="caution">● Active Case / Disputed</option>
          </select>
        </SelectWrap>

        <a
          href="/ballot"
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-amber-950 shadow-sm transition-colors hover:bg-amber-300 sm:text-[11px]"
        >
          <Vote className="h-4 w-4" aria-hidden />
          My complete 2027 ballot →
        </a>
      </div>

      <p className="mt-2 text-[9px] font-medium leading-relaxed text-slate-400">
        Ward lists live for Nairobi (85/85) and Uasin Gishu (30/30); Kisumu Central ward data compiled, other
        counties pending IEBC gazetteer import — extend coverage via <code className="rounded bg-slate-100 px-1">/admin → Bulk import</code> and county-by-county ward entries.
      </p>
    </div>
  );
}
