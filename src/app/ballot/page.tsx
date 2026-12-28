import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Vote,
  Users,
  Building2,
  Landmark,
  Flower2,
  Briefcase,
  Home,
  Flag,
  Inbox,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import BallotSelector from "@/components/BallotSelector";
import WhatsAppShareButton from "@/components/WhatsAppShareButton";
import { getLeaderDirectory, type LeaderCardData } from "@/lib/queries";
import {
  avatarHue,
  bidStatusTone,
  iebcTone,
  initialsOf,
  seatLevelTone,
  tierClasses,
  tierDot,
} from "@/lib/meta";
import { formatElectoralArea, KENYAN_COUNTIES } from "@/lib/locations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Complete 2027 Ballot — Every Race in Your Polling Area",
  description:
    "Pick your county, constituency and ward to see every tracked 2027 race on your ballot: President, Governor, Senator, Woman Representative, MP and MCA — each with sourced profiles. Free and non-partisan.",
  alternates: { canonical: "/ballot" },
  openGraph: {
    type: "website",
    url: "/ballot",
    title: "My Complete 2027 Ballot — Know Your Leader",
    description:
      "Check every tracked 2027 race on your ballot from President to MCA with verified, source-linked profiles.",
    images: [
      {
        url: "/api/og?title=My%20Complete%202027%20Ballot&subtitle=President%2C%20Governor%2C%20Senator%2C%20Woman%20Rep%2C%20MP%20%26%20MCA&badge=KENYA%202027%20BALLOT",
        width: 1200,
        height: 630,
      },
    ],
  },
};

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

export default async function BallotPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const county = pick(sp.county);
  const constituency = pick(sp.constituency);
  const ward = pick(sp.ward);
  const countyObj = KENYAN_COUNTIES.find((c) => c.name === county);

  const directory = await getLeaderDirectory();
  const vying = directory.filter((d) => d.leader.vyingSeatLevel !== "Not Vying / Unconfirmed");
  const area = (d: LeaderCardData) => d.leader.vyingElectoralArea;

  const races = countyObj
    ? [
        {
          seat: "President",
          icon: Flag,
          title: "President & Deputy President",
          scope: "National — every Kenyan casts this vote",
          candidates: vying.filter((d) => d.leader.vyingSeatLevel === "President"),
        },
        {
          seat: "Governor",
          icon: Building2,
          title: `Governor of ${county} County`,
          scope: `${county} County (county-wide race)`,
          candidates: vying.filter((d) => d.leader.vyingSeatLevel === "Governor" && area(d).county === county),
        },
        {
          seat: "Senator",
          icon: Landmark,
          title: `Senator for ${county} County`,
          scope: `${county} County (county-wide race)`,
          candidates: vying.filter((d) => d.leader.vyingSeatLevel === "Senator" && area(d).county === county),
        },
        {
          seat: "Woman Representative",
          icon: Flower2,
          title: `Woman Representative — ${county} County`,
          scope: `${county} County — elects the National Assembly Woman Rep`,
          candidates: vying.filter((d) => d.leader.vyingSeatLevel === "Woman Representative" && area(d).county === county),
        },
        {
          seat: "MP",
          icon: Briefcase,
          title: constituency ? `MP — ${constituency} Constituency` : `MP — pick your constituency above`,
          scope: constituency ? `${constituency} Constituency` : "Constituency-level race",
          candidates: constituency
            ? vying.filter((d) => d.leader.vyingSeatLevel === "MP" && area(d).constituency === constituency)
            : [],
        },
        {
          seat: "MCA",
          icon: Home,
          title: ward ? `MCA — ${ward} Ward` : `MCA — pick your ward above`,
          scope: ward && constituency ? `${ward} Ward, ${constituency} Constituency` : "Ward-level race",
          candidates: ward
            ? vying.filter((d) => d.leader.vyingSeatLevel === "MCA" && area(d).ward === ward)
            : [],
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-[#1E293B]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Home
        </Link>
      </nav>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1E293B]">
            2 · Your 2027 ballot, complete
          </p>
          <h1 className="mt-1 flex items-center gap-3 font-serif text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            <Vote className="h-8 w-8 text-[#1E293B]" aria-hidden />
            My complete 2027 ballot
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
            Every race your ballot will carry on 10 August 2027 — from President to your ward MCA —
            matched to your exact polling area, each with sourced, verified profiles.
          </p>
        </div>
        <WhatsAppShareButton
          title={county ? `My 2027 Ballot — ${county}${constituency ? `, ${constituency}` : ""}` : "My Complete 2027 Ballot — Know Your Leader"}
          description="Check every tracked 2027 race from President to MCA on Know Your Leader."
          url={
            county
              ? `/ballot?county=${encodeURIComponent(county)}${constituency ? `&constituency=${encodeURIComponent(constituency)}` : ""}${ward ? `&ward=${encodeURIComponent(ward)}` : ""}`
              : "/ballot"
          }
        />
        {countyObj && (
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600 sm:text-[11px]">
            <span className="text-slate-400">Your area:</span> {ward ? `${ward} Ward · ` : ""}{constituency ? `${constituency} · ` : ""}{county}
          </div>
        )}
      </div>

      <div className="mt-4">
        <BallotSelector county={county} constituency={constituency} ward={ward} />
      </div>

      {/* ════════ RACES ════════ */}
      {!countyObj ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Flag, seat: "President", note: "Nationwide — the top race on every ballot." },
            { icon: Building2, seat: "Governor", note: "County-wide executive head." },
            { icon: Landmark, seat: "Senator", note: "County-wide upper-house seat." },
            { icon: Flower2, seat: "Woman Representative", note: "County-wide National Assembly seat." },
            { icon: Briefcase, seat: "MP", note: "Your constituency's voice in the National Assembly." },
            { icon: Home, seat: "MCA", note: "Your ward's seat in the County Assembly." },
          ].map(({ icon: Icon, seat, note }) => (
            <div key={seat} className="rounded-2xl border border-dashed border-slate-300 bg-white p-5">
              <Icon className="h-6 w-6 text-[#1E293B]" aria-hidden />
              <p className="mt-2 font-serif text-lg font-black text-slate-900">{seat}</p>
              <p className="mt-0.5 text-xs text-slate-600">{note}</p>
            </div>
          ))}
          <p className="col-span-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-xs font-semibold text-amber-900">
            ↑ Select your county (and constituency + ward) to unlock your complete ballot with tracked candidates.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
            <Users className="h-4 w-4" aria-hidden />
            2 · Your six races in {county}
            {constituency ? ` · ${constituency}` : ""}
            {ward ? ` · ${ward} Ward` : ""}
          </div>
          <div className="mt-2 grid gap-4">
            {races.map(({ seat, icon: Icon, title, scope, candidates }) => (
              <section
                key={seat}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                aria-labelledby={`race-${seat}`}
              >
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${seatLevelTone(seat)}`}>
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h2 id={`race-${seat}`} className="font-serif text-sm font-black leading-tight text-slate-900 sm:text-base">
                        {title}
                      </h2>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[10px]">
                        {scope}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-slate-600 sm:text-[10px]">
                    {candidates.length} tracked {candidates.length === 1 ? "candidate" : "candidates"}
                  </span>
                </header>

                {candidates.length === 0 ? (
                  <div className="flex flex-col items-start gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="flex items-start gap-2">
                      <Inbox className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" aria-hidden />
                      <p className="text-xs leading-relaxed text-slate-600">
                        <strong className="text-slate-800">No tracked candidate yet.</strong> Nominations open
                        in 2027 — if someone has declared, help document them:{" "}
                        <Link href="/submit-tip" className="font-bold text-[#1E293B] underline underline-offset-2">
                          submit a source URL
                        </Link>.
                      </p>
                    </div>
                    <Link
                      href="/submit-tip"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#1E293B] px-3 py-1.5 text-[10px] font-bold text-[#1E293B] hover:bg-[#1E293B] hover:text-[#F8FAFC]"
                    >
                      Nominate this race <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                ) : (
                  <ol className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
                    {candidates.map(({ leader, tier, verifiedCount, activeCaseCount }) => (
                      <li key={leader.id}>
                        <Link
                          href={`/leaders/${leader.slug}`}
                          className="flex h-full items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-[#1E293B] hover:shadow-md"
                        >
                          <span
                            aria-hidden
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-black text-[#F8FAFC] ${avatarHue(leader.slug)}`}
                          >
                            {initialsOf(leader.fullName)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-serif text-sm leading-tight font-black text-slate-900">
                              {leader.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
                            </span>
                            <span className="mt-0.5 block truncate text-[9px] font-semibold text-slate-500">
                              {leader.partyOrMovement}
                            </span>
                            <span className="mt-1 flex flex-wrap items-center gap-1">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[8px] font-bold ${tierClasses(tier)}`}>
                                <span className={`h-1 w-1 rounded-full ${tierDot(tier)}`} aria-hidden />
                                {tier === "verified" ? "Verified record" : "Active case"}
                              </span>
                              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[8px] font-bold text-slate-600">
                                {verifiedCount} verified · {activeCaseCount} live
                              </span>
                            </span>
                            <span className={`mt-1 inline-flex w-fit items-center rounded-full border px-1.5 py-0.5 text-[7px] font-black uppercase ${iebcTone(leader.iebcClearanceStatus)}`}>
                              {leader.iebcClearanceStatus}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </div>

          <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-[10px] leading-relaxed font-medium text-slate-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
            Ballots are finalized by IEBC. &quot;IEBC Cleared&quot; shows party nominees only after IEBC gazetted the final list.
            Not affiliated with IEBC — verify your registration at iebc.or.ke.
          </p>
        </>
      )}
    </div>
  );
}
