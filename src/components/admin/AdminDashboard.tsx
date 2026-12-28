"use client";

import { useState } from "react";
import {
  Inbox,
  Megaphone,
  Gavel,
  LogOut,
  Check,
  X,
  ExternalLink,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { caseStatusTone } from "@/lib/meta";

const CASE_STATUSES = [
  "Active / Pending",
  "Appealed",
  "Ruling Delivered",
  "Dismissed / Set Aside",
  "Unconfirmed Filing",
] as const;

interface PendingItem {
  id: number;
  submissionType: string;
  details: string;
  evidenceUrl: string;
  createdAt: string;
  leaderName: string;
  leaderSlug: string;
}
interface CaseItem {
  id: number;
  caseTitle: string;
  courtName: string;
  status: string;
  lastUpdated: string;
  leaderName: string;
}
interface LeaderOption {
  id: number;
  slug: string;
  fullName: string;
}

export default function AdminDashboard({
  overview,
  pending,
  cases,
  leaders,
}: {
  overview: { totalSubmissions: number; pendingSubmissions: number; totalActivities: number };
  pending: PendingItem[];
  cases: CaseItem[];
  leaders: LeaderOption[];
}) {
  const [tab, setTab] = useState<"submissions" | "activity" | "cases">("submissions");
  const [pendingItems, setPendingItems] = useState(pending);
  const [caseItems, setCaseItems] = useState(cases);
  const [toast, setToast] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  }

  async function decide(id: number, action: "approve" | "reject") {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed");
      setPendingItems((items) => items.filter((i) => i.id !== id));
      flash(action === "approve" ? "Submission approved — queued for editorial publish." : "Submission rejected.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  async function saveCaseStatus(id: number, status: string) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/cases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed");
      setCaseItems((items) =>
        items.map((c) =>
          c.id === id ? { ...c, status, lastUpdated: new Date().toISOString().slice(0, 10) } : c
        )
      );
      flash("Case status updated.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <div className="mt-3">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1E293B]">
            Editorial console
          </p>
          <h1 className="mt-0.5 font-serif text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Moderation desk
          </h1>
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:border-red-400 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Sign out
        </button>
      </div>

      {/* Stat chips */}
      <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-amber-900">
          <Inbox className="h-4 w-4" aria-hidden />
          {overview.pendingSubmissions} pending review
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
          <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden />
          {overview.totalSubmissions} total submissions
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
          <Megaphone className="h-4 w-4 text-[#1E293B]" aria-hidden />
          {overview.totalActivities} activity entries live
        </span>
      </div>

      {toast && (
        <p role="status" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          {toast}
        </p>
      )}

      {/* Tabs */}
      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-slate-200 nice-scroll" role="tablist">
        <TabButton active={tab === "submissions"} onClick={() => setTab("submissions")} icon={<Inbox className="h-4 w-4" aria-hidden />} label={`Submissions (${pendingItems.length})`} />
        <TabButton active={tab === "activity"} onClick={() => setTab("activity")} icon={<Megaphone className="h-4 w-4" aria-hidden />} label="Add daily activity" />
        <TabButton active={tab === "cases"} onClick={() => setTab("cases")} icon={<Gavel className="h-4 w-4" aria-hidden />} label="Update case status" />
      </div>

      {/* ── Submissions queue ─────────────────────────────────────── */}
      {tab === "submissions" && (
        <div className="mt-4 grid gap-3">
          {pendingItems.length === 0 && (
            <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/50 p-10 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" aria-hidden />
              <p className="mt-2 font-serif text-lg font-bold text-emerald-900">Queue is clear</p>
              <p className="text-xs text-emerald-800">Every public submission has been reviewed.</p>
            </div>
          )}
          {pendingItems.map((item) => (
            <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-white">
                    {item.submissionType}
                  </span>
                  <span className="text-xs font-black text-[#1E293B]">{item.leaderName}</span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    #KYK-{String(item.id).padStart(4, "0")} ·{" "}
                    {new Date(item.createdAt).toLocaleString("en-KE", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-800">{item.details}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={item.evidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:border-[#1E293B] hover:text-[#1E293B]"
                >
                  Open evidence <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
                <button
                  onClick={() => decide(item.id, "approve")}
                  disabled={busyId === item.id}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {busyId === item.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Check className="h-4 w-4" aria-hidden />}
                  Approve
                </button>
                <button
                  onClick={() => decide(item.id, "reject")}
                  disabled={busyId === item.id}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-[11px] font-bold text-red-800 hover:bg-red-100 disabled:opacity-50"
                >
                  <X className="h-4 w-4" aria-hidden />
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ── Add daily activity ────────────────────────────────────── */}
      {tab === "activity" && <ActivityForm leaders={leaders} onDone={flash} />}

      {/* ── Case status updater ───────────────────────────────────── */}
      {tab === "cases" && (
        <div className="mt-4 grid gap-3">
          {caseItems.map((c) => (
            <article key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {c.leaderName} · updated {c.lastUpdated}
                  </p>
                  <h3 className="mt-0.5 text-sm font-bold leading-snug text-slate-900">{c.caseTitle}</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">{c.courtName}</p>
                </div>
                <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[9px] font-black uppercase ${caseStatusTone(c.status)}`}>
                  {c.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500" htmlFor={`case-${c.id}`}>
                  New status
                </label>
                <select
                  id={`case-${c.id}`}
                  defaultValue={c.status}
                  onChange={(e) => saveCaseStatus(c.id, e.target.value)}
                  disabled={busyId === c.id}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E293B]"
                >
                  {CASE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {busyId === c.id && <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden />}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-bold transition-colors ${
        active ? "border-[#1E293B] text-[#1E293B]" : "border-transparent text-slate-500 hover:text-slate-900"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ActivityForm({
  leaders,
  onDone,
}: {
  leaders: LeaderOption[];
  onDone: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    leaderId: leaders[0]?.id ?? 0,
    activityDate: new Date().toISOString().slice(0, 10),
    activityType: "Speech",
    location: "",
    headline: "",
    keyQuotesOrSummary: "",
    sourceName: "",
    sourceUrl: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: k === "leaderId" ? Number(e.target.value) : e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok: boolean; id?: number; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed to save");
      onDone(`Activity #${data.id} published to the Daily Feed.`);
      setForm((f) => ({ ...f, location: "", headline: "", keyQuotesOrSummary: "", sourceName: "", sourceUrl: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setBusy(false);
    }
  }

  const cls =
    "w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#1E293B] focus:ring-2 focus:ring-[#1E293B]/20";
  const lbl = "mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500";

  return (
    <form onSubmit={onSubmit} className="mt-4 grid max-w-3xl gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className={lbl}>Leader *</span>
          <select className={cls} value={form.leaderId} onChange={set("leaderId")} required>
            {leaders.map((l) => (
              <option key={l.id} value={l.id}>
                {l.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className={lbl}>Activity date *</span>
          <input type="date" className={cls} value={form.activityDate} onChange={set("activityDate")} required />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className={lbl}>Type *</span>
          <select className={cls} value={form.activityType} onChange={set("activityType")}>
            {["Speech", "Rally", "Parliament / Official Action", "Media Interview"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={lbl}>Location *</span>
          <input className={cls} value={form.location} onChange={set("location")} placeholder="e.g. Uhuru Park, Nairobi" required />
        </label>
      </div>
      <label>
        <span className={lbl}>Headline *</span>
        <input className={cls} value={form.headline} onChange={set("headline")} placeholder="One-line summary of what happened" required minLength={8} />
      </label>
      <label>
        <span className={lbl}>Key quotes / summary *</span>
        <textarea className={cls} rows={3} value={form.keyQuotesOrSummary} onChange={set("keyQuotesOrSummary")} placeholder="Verbatim quote in quotes, or a neutral 2–3 sentence summary" required minLength={10} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className={lbl}>Source outlet *</span>
          <input className={cls} value={form.sourceName} onChange={set("sourceName")} placeholder="e.g. Standard Digital" required minLength={3} />
        </label>
        <label>
          <span className={lbl}>Source URL *</span>
          <input className={cls} type="url" value={form.sourceUrl} onChange={set("sourceUrl")} placeholder="https://…" required />
        </label>
      </div>
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-2.5 text-[11px] font-semibold text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#1E293B] px-5 py-2.5 text-sm font-bold text-[#F8FAFC] hover:bg-[#334155] disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Check className="h-4 w-4" aria-hidden />}
        Publish to Daily Feed
      </button>
    </form>
  );
}
