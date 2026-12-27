import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { isAdmin } from "@/lib/admin";
import {
  getAdminOverview,
  getAllCases,
  getLeaderOptions,
  getPendingSubmissions,
} from "@/lib/queries";
import AdminLoginForm from "@/components/admin/LoginForm";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Moderation Desk",
  description: "Internal moderation for Know Your Leader submissions, activity entries and case statuses.",
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: "/admin" },
};

export default async function AdminPage() {
  const authed = await isAdmin();

  if (!authed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center sm:py-24">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0f3d2e] shadow-lg">
          <Lock className="h-7 w-7 text-[#e9c767]" aria-hidden />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-black tracking-tight text-slate-900">
          Moderation desk — restricted
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          This area is for the Know Your Leader editorial team. Public submissions are reviewed
          here before any public display. Unauthorised access is logged.
        </p>
        <div className="mt-5 w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <AdminLoginForm />
        </div>
        <Link href="/" className="mt-4 text-[11px] font-bold text-slate-400 hover:text-slate-600">
          ← Back to public directory
        </Link>
      </div>
    );
  }

  const [overview, pending, cases, leaderOptions] = await Promise.all([
    getAdminOverview(),
    getPendingSubmissions(),
    getAllCases(),
    getLeaderOptions(),
  ]);

  const pendingSerialized = pending.map(({ submission, leader }) => ({
    id: submission.id,
    submissionType: submission.submissionType,
    details: submission.details,
    evidenceUrl: submission.evidenceUrl,
    createdAt: submission.createdAt.toISOString(),
    leaderName: leader.fullName.replace(/^(Dr|Hon)\.?\s*/, ""),
    leaderSlug: leader.slug,
  }));

  const casesSerialized = cases.map(({ courtCase, leader }) => ({
    id: courtCase.id,
    caseTitle: courtCase.caseTitle,
    courtName: courtCase.courtName,
    status: courtCase.status,
    lastUpdated: courtCase.lastUpdated,
    leaderName: leader.fullName.replace(/^(Dr|Hon)\.?\s*/, ""),
  }));

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-[#0f3d2e]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Public directory
        </Link>
      </nav>
      <AdminDashboard
        overview={overview}
        pending={pendingSerialized}
        cases={casesSerialized}
        leaders={leaderOptions}
      />
    </div>
  );
}
