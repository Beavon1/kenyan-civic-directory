import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Inbox,
  Link2,
  ShieldCheck,
  FileText,
  Scale,
  Megaphone,
  MessageSquareWarning,
  PenLine,
  AlertCircle,
} from "lucide-react";
import { getLeaderOptions } from "@/lib/queries";
import SubmitTipForm from "@/components/SubmitTipForm";

export const metadata: Metadata = {
  title: "Submit a Tip, Correction or Right of Reply",
  description:
    "Citizens and campaign teams: submit a daily speech, court update, rumour to fact-check, or correction / right of reply — evidence URL mandatory. Reviewed by editors before publication.",
  alternates: { canonical: "/submit-tip" },
  robots: { index: true, follow: true },
};

const pick = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? v[0] ?? "" : v ?? "";

export default async function SubmitTipPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initialLeader = pick(sp.leader);
  const leaders = await getLeaderOptions();

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-[#0f3d2e]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Home
        </Link>
      </nav>

      <div className="mt-2 grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="lg:col-span-7">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0f3d2e]">
            Citizen desk
          </p>
          <h1 className="mt-1 font-serif text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Submit an update, correction<br className="hidden sm:block" /> or right of reply
          </h1>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm">
            For citizens, journalists and campaign teams. <strong>A source URL is mandatory</strong> —
            we publish nothing we cannot trace. Submissions are reviewed by our moderation desk
            before any public display. This is not a comment section and not a petition channel.
          </p>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <SubmitTipForm leaders={leaders} initialLeaderSlug={initialLeader} />
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-serif text-base font-black text-slate-900">
              <Inbox className="h-5 w-5 text-[#0f3d2e]" aria-hidden />
              What we accept
            </h2>
            <ul className="mt-3 grid gap-2.5 text-xs leading-relaxed text-slate-700">
              <Accept
                icon={<Megaphone className="h-4 w-4 text-[#0f3d2e]" aria-hidden />}
                title="Daily Update"
                body="A verifiable speech, rally, official action or interview with date, venue and a public link."
              />
              <Accept
                icon={<Scale className="h-4 w-4 text-amber-700" aria-hidden />}
                title="Court Update"
                body="New filing, ruling, withdrawal or status change in any case involving a tracked leader."
              />
              <Accept
                icon={<MessageSquareWarning className="h-4 w-4 text-orange-700" aria-hidden />}
                title="Rumour Report"
                body="A circulating claim you believe deserves fact-check. It will be quarantined, never presented as fact."
              />
              <Accept
                icon={<PenLine className="h-4 w-4 text-sky-700" aria-hidden />}
                title="Correction / Right of Reply"
                body="Campaign teams and subjects of entries may respond. We publish corrections with equal prominence."
              />
            </ul>
          </div>

          <div className="rounded-2xl border border-[#0f3d2e]/20 bg-[#0f3d2e] p-5 text-[#f5f1e6]">
            <h2 className="flex items-center gap-2 font-serif text-base font-black">
              <ShieldCheck className="h-5 w-5 text-[#e9c767]" aria-hidden />
              How we handle it
            </h2>
            <ol className="mt-3 grid list-decimal gap-1.5 pl-5 text-[11px] leading-relaxed text-[#d7d2c4]">
              <li>Logged with a reference number and your stated source.</li>
              <li>Moderators check the source, the date and the leader&apos;s identity.</li>
              <li>Criticisms and court updates require a primary document or two named outlets.</li>
              <li>Approved items appear in the profile; disputed ones are flagged, never silently dropped.</li>
              <li>Right-of-reply notes are published verbatim alongside the original entry.</li>
            </ol>
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[11px] leading-relaxed text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>
              <strong>Not accepted:</strong> anonymous allegations without evidence, personal data of
              private individuals, instructions to remove court records, or claims sourced only to
              private WhatsApp groups. We comply with the Data Protection Act (2019) and Kenya&apos;s
              defamation law. <Link href="/" className="font-bold underline underline-offset-2">Read our method</Link>.
            </p>
          </div>

          <p className="flex items-center gap-1.5 px-1 text-[10px] font-semibold text-slate-400">
            <Link2 className="h-3.5 w-3.5" aria-hidden />
            Submissions may be quoted in our transparency log once reviewed.
            <FileText className="ml-1 h-3.5 w-3.5" aria-hidden />
          </p>
        </aside>
      </div>
    </div>
  );
}

function Accept({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100">
        {icon}
      </span>
      <span>
        <strong className="text-slate-900">{title}.</strong> {body}
      </span>
    </li>
  );
}
