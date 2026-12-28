import Link from "next/link";
import { Scale, Users } from "lucide-react";
import {
  applyDirectoryFilters,
  getFilterOptions,
  getLeaderDirectory,
} from "@/lib/queries";
import LeaderCard, { EmptyDirectoryState } from "@/components/LeaderCard";
import LocationFilter from "@/components/LocationFilter";

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

export default async function LeaderDirectory({
  searchParams,
  basePath = "/",
  heading = "Tracked aspirants & officeholders",
  subheading = "President · Governor · Senator · Woman Representative · MP · MCA",
  maxItems,
}: {
  searchParams: Record<string, string | string[] | undefined>;
  basePath?: string;
  heading?: string;
  subheading?: string;
  maxItems?: number;
}) {
  const q = pick(searchParams.q).trim();
  const seat = pick(searchParams.seat);
  const status = pick(searchParams.status);
  const county = pick(searchParams.county);
  const constituency = pick(searchParams.constituency);
  const ward = pick(searchParams.ward);
  const tier = pick(searchParams.tier);

  const directory = await getLeaderDirectory();
  const filteredAll = applyDirectoryFilters(directory, {
    q: q || undefined,
    seat: seat || undefined,
    status: status || undefined,
    county: county || undefined,
    constituency: constituency || undefined,
    ward: ward || undefined,
    tier: tier || undefined,
  });
  const filtered = maxItems ? filteredAll.slice(0, maxItems) : filteredAll;
  const hasFilters = Boolean(q || seat || status || county || constituency || ward || tier);

  return (
    <section className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1E293B]">
            {subheading}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {hasFilters ? (
              <>
                {filteredAll.length} of {directory.length}{" "}
                {filteredAll.length === 1 ? "leader" : "leaders"} shown
              </>
            ) : (
              heading
            )}
          </h2>
        </div>
        <Link
          href="/compare"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-white px-3 py-2 text-xs font-bold text-[#1E293B] transition-colors hover:bg-[#1E293B] hover:text-[#F8FAFC]"
        >
          <Scale className="h-4 w-4" aria-hidden />
          Compare side-by-side
        </Link>
      </div>

      <div className="mt-4">
        <LocationFilter
          basePath={basePath}
          state={{ q, county, constituency, ward, seat, status, tier }}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyDirectoryState />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((card) => (
            <LeaderCard key={card.leader.id} card={card} />
          ))}
        </div>
      )}

      <p className="mt-4 flex items-center gap-1.5 text-center text-[10px] font-medium text-slate-400">
        <Users className="h-4 w-4" aria-hidden />
        Showing {filtered.length} of {directory.length} tracked leaders · 47 counties · 290 constituencies ·
        2027 IEBC clearance statuses shown on every card
      </p>
    </section>
  );
}
