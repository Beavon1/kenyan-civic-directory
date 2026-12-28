import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Scale,
  BadgeCheck,
  AlertTriangle,
  Gavel,
  Megaphone,
  CalendarCheck2,
  ArrowRight,
  MapPin,
  Vote,
} from "lucide-react";
import { getLeadersForCompare } from "@/lib/queries";
import ComparePicker from "@/components/ComparePicker";
import WhatsAppShareButton from "@/components/WhatsAppShareButton";
import { formatElectoralArea } from "@/lib/locations";
import {
  avatarHue,
  bidStatusTone,
  caseStatusTone,
  iebcTone,
  initialsOf,
  tierClasses,
  tierDot,
} from "@/lib/meta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Kenya 2027 Aspirants — Side-by-Side",
  description:
    "Side-by-side comparison of Kenya 2027 presidential aspirants: careers, verified achievements, documented criticisms, live court cases and recent campaign activity — every cell sourced.",
  alternates: { canonical: "/compare" },
  openGraph: {
    type: "website",
    url: "/compare",
    title: "Compare Kenya 2027 Aspirants Side-by-Side",
    description:
      "Compare verified achievements, audit flags, court cases and career timelines side by side.",
    images: [
      {
        url: "/api/og?title=Compare%202027%20Aspirants&subtitle=Side-by-side%20careers%2C%20verified%20records%20and%20court%20cases&badge=SIDE-BY-SIDE%20COMPARE",
        width: 1200,
        height: 630,
      },
    ],
  },
};

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

const DEFAULTS = ["fred-matiangi", "edwin-sifuna", "kalonzo-musyoka"];

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const requested = pick(sp.leaders)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allSlugs = [
    "william-ruto",
    "kithure-kindiki",
    "fred-matiangi",
    "edwin-sifuna",
    "kalonzo-musyoka",
    "rigathi-gachagua",
  ];
  const validRequested = requested.filter((s) => allSlugs.includes(s));
  let selected = [...new Set(validRequested)];
  for (const d of DEFAULTS) {
    if (selected.length >= 3) break;
    if (!selected.includes(d)) selected.push(d);
  }
  selected = selected.slice(0, 3);

  const data = await getLeadersForCompare(selected);
  const pickerLeaders = (await getLeadersForCompare(allSlugs)).map((d) => ({
    slug: d.leader.slug,
    fullName: d.leader.fullName,
  }));

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-[#1E293B]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All leaders
        </Link>
      </nav>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Compare the <span className="text-[#1E293B]">2027 aspirants</span>
        </h1>
        <WhatsAppShareButton
          title="Compare Kenya 2027 Aspirants — Know Your Leader"
          description={`Side-by-side record: ${selected.join(" vs ")}`}
          url={`/compare?leaders=${encodeURIComponent(selected.join(","))}`}
        />
      </div>
      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
        Career history, achievements, criticisms, active cases and recent activity — side by side,
        with every cell traceable to a named source. Pick up to three leaders.
      </p>

      <div className="mt-4">
        <ComparePicker leaders={pickerLeaders} selected={selected} />
      </div>

      {data.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Select at least one leader above to build the comparison.
        </p>
      ) : (
        <div className="nice-scroll mt-5 overflow-x-auto pb-2">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm">
            <caption className="sr-only">
              Side-by-side comparison of Kenya 2027 presidential aspirants
            </caption>
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 w-40 border-b border-slate-200 bg-slate-50 p-3 align-bottom sm:w-48">
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                    Dimension
                  </span>
                </th>
                {data.map(({ leader, tier }) => (
                  <th
                    key={leader.id}
                    scope="col"
                    className="min-w-52 border-b border-slate-200 bg-slate-50 p-3 align-top"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black text-[#F8FAFC] ${avatarHue(leader.slug)}`}
                      >
                        {initialsOf(leader.fullName)}
                      </span>
                      <span className="min-w-0">
                        <Link
                          href={`/leaders/${leader.slug}`}
                          className="block font-serif text-sm leading-tight font-black text-slate-900 hover:text-[#1E293B]"
                        >
                          {leader.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
                        </Link>
                        <Link
                          href={`/leaders/${leader.slug}`}
                          className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1E293B] hover:underline"
                        >
                          Full profile <ArrowRight className="h-3 w-3" aria-hidden />
                        </Link>
                      </span>
                    </div>
                    <span className={`mt-2 inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold ${tierClasses(tier)}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${tierDot(tier)}`} aria-hidden />
                      {tier === "verified" ? "Verified Record" : "Active Case / Disputed"}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[11px] leading-snug text-slate-700">
              <Row label="Party / Movement">
                {data.map(({ leader }) => (
                  <Td key={leader.id}><strong>{leader.partyOrMovement}</strong></Td>
                ))}
              </Row>
              <Row label="2027 bid status">
                {data.map(({ leader }) => (
                  <Td key={leader.id}>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-black uppercase ${bidStatusTone(leader.bidStatus)}`}>
                      {leader.bidStatus}
                    </span>
                  </Td>
                ))}
              </Row>
              <Row label="Currently holds" icon={<MapPin className="h-3.5 w-3.5 text-sky-700" aria-hidden />}>
                {data.map(({ leader }) => (
                  <Td key={leader.id}>
                    <strong>{leader.currentPositionTitle}</strong>
                    <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-wide text-slate-500">
                      {leader.currentRoleStatus} · {formatElectoralArea(leader.currentElectoralArea)}
                    </span>
                  </Td>
                ))}
              </Row>
              <Row label="Vying for (2027)" icon={<Vote className="h-3.5 w-3.5 text-amber-700" aria-hidden />}>
                {data.map(({ leader }) => (
                  <Td key={leader.id}>
                    <strong>{leader.vyingSeatLevel}</strong>
                    {leader.vyingSeatLevel !== "Not Vying / Unconfirmed" && (
                      <>
                        <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-wide text-slate-500">
                          {formatElectoralArea(leader.vyingElectoralArea)}
                        </span>
                        <span className={`mt-1 inline-flex w-fit items-center rounded-full border px-1.5 py-0.5 text-[8px] font-black uppercase ${iebcTone(leader.iebcClearanceStatus)}`}>
                          {leader.iebcClearanceStatus}
                        </span>
                      </>
                    )}
                  </Td>
                ))}
              </Row>
              <Row label="Education">
                {data.map(({ leader }) => (
                  <Td key={leader.id}>
                    <ul className="grid gap-0.5">
                      {leader.education.slice(0, 2).map((e, i) => (
                        <li key={i}>· {e}</li>
                      ))}
                    </ul>
                  </Td>
                ))}
              </Row>
              <Row label="Career history">
                {data.map(({ leader }) => (
                  <Td key={leader.id}>
                    <ol className="grid gap-1">
                      {leader.careerTimeline.slice(0, 4).map((r, i) => (
                        <li key={i}>
                          <span className="font-bold text-slate-500">{r.years}:</span> {r.role}
                        </li>
                      ))}
                    </ol>
                  </Td>
                ))}
              </Row>
              <Row label="Documented achievements" icon={<BadgeCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden />}>
                {data.map(({ leader, track }) => {
                  const items = track.filter((t) => t.type === "positive_achievement").slice(0, 3);
                  return (
                    <Td key={leader.id}>
                      {items.length === 0 ? "—" : (
                        <ul className="grid gap-1">
                          {items.map((t) => (
                            <li key={t.id}>
                              • {t.title}{" "}
                              <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="whitespace-nowrap font-bold text-[#1E293B] hover:underline">
                                [{t.sourceName}]
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Td>
                  );
                })}
              </Row>
              <Row label="Documented criticisms" icon={<AlertTriangle className="h-3.5 w-3.5 text-orange-700" aria-hidden />}>
                {data.map(({ leader, track }) => {
                  const items = track.filter((t) => t.type === "criticism_controversy").slice(0, 3);
                  return (
                    <Td key={leader.id}>
                      {items.length === 0 ? "—" : (
                        <ul className="grid gap-1">
                          {items.map((t) => (
                            <li key={t.id}>
                              • {t.title}{" "}
                              <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="whitespace-nowrap font-bold text-orange-800 hover:underline">
                                [{t.sourceName}]
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Td>
                  );
                })}
              </Row>
              <Row label="Court cases & disputes" icon={<Gavel className="h-3.5 w-3.5 text-amber-700" aria-hidden />}>
                {data.map(({ leader, cases }) => (
                  <Td key={leader.id}>
                    {cases.length === 0 ? (
                      <span className="font-semibold text-emerald-800">None on file</span>
                    ) : (
                      <ul className="grid gap-1">
                        {cases.map((c) => (
                          <li key={c.id} className="flex flex-col gap-0.5">
                            <span className={`w-fit rounded-full border px-1.5 py-0.5 text-[8px] font-black uppercase ${caseStatusTone(c.status)}`}>
                              {c.status}
                            </span>
                            {c.caseTitle}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Td>
                ))}
              </Row>
              <Row label="Latest activity" icon={<Megaphone className="h-3.5 w-3.5 text-slate-600" aria-hidden />}>
                {data.map(({ leader, activities }) => (
                  <Td key={leader.id}>
                    <ol className="grid gap-1">
                      {activities.slice(0, 2).map((a) => (
                        <li key={a.id}>
                          <span className="font-bold text-slate-500">
                            {new Date(a.activityDate + "T00:00:00Z").toLocaleDateString("en-KE", { day: "numeric", month: "short" })}:
                          </span>{" "}
                          {a.headline}
                        </li>
                      ))}
                    </ol>
                  </Td>
                ))}
              </Row>
              <Row label="Last verified" icon={<CalendarCheck2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden />}>
                {data.map(({ leader }) => (
                  <Td key={leader.id}>
                    <strong>{new Date(leader.lastVerifiedDate + "T00:00:00Z").toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</strong>
                  </Td>
                ))}
              </Row>
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[10px] font-semibold text-slate-400">
        <Scale className="h-3.5 w-3.5" aria-hidden />
        Comparison compiled 30 Dec 2026 · Sources linked per row ·{" "}
        <Link href="/submit-tip" className="underline underline-offset-2 hover:text-slate-700">
          Report an error
        </Link>
      </p>
    </div>
  );
}

function Row({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <tr className="align-top odd:bg-white even:bg-slate-50/60">
      <th
        scope="row"
        className="sticky left-0 border-b border-slate-100 bg-inherit p-3 align-top text-[10px] font-black uppercase tracking-wide text-slate-500"
      >
        <span className="flex items-center gap-1.5">
          {icon}
          {label}
        </span>
      </th>
      {children}
    </tr>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="border-b border-slate-100 p-3 align-top">{children}</td>;
}
