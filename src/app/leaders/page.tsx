import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Users, MapPin } from "lucide-react";
import LeaderDirectory from "@/components/LeaderDirectory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Tracked Leaders — President to MCA, Every County",
  description:
    "Browse every tracked aspirant and officeholder across Kenya's six elective levels — President, Governor, Senator, Woman Representative, MP and MCA — filterable by county, constituency, ward, seat level and status.",
  alternates: { canonical: "/leaders" },
};

export default async function LeadersIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-3 pt-5 sm:px-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#1E293B]">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Home
            </Link>
          </nav>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 font-serif text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            <Users className="h-7 w-7 text-[#1E293B]" aria-hidden />
            The Directory — <span className="text-[#1E293B]">President to MCA</span>
          </h1>
          <p className="mb-4 mt-1 flex max-w-2xl items-start gap-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1E293B]" aria-hidden />
            Filter the field by county, constituency and ward, seat level, and status (current
            incumbents vs 2027 aspirants). Counties with verified ward lists show full cascading
            filters; others roll out via county-by-county imports.
          </p>
        </div>
      </div>
      <LeaderDirectory
        searchParams={sp}
        basePath="/leaders"
        heading="All tracked leaders"
        subheading="President · Governor · Senator · Woman Rep · MP · MCA"
      />
    </div>
  );
}
