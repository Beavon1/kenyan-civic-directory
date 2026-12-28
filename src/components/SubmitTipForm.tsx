"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Loader2, Send, AlertTriangle } from "lucide-react";

const TYPES = [
  "Daily Update",
  "Court Update",
  "Rumour Report",
  "Correction / Right of Reply",
] as const;

export default function SubmitTipForm({
  leaders,
  initialLeaderSlug,
}: {
  leaders: { id: number; slug: string; fullName: string }[];
  initialLeaderSlug?: string;
}) {
  const initialId = useMemo(
    () => leaders.find((l) => l.slug === initialLeaderSlug)?.id ?? leaders[0]?.id ?? 0,
    [leaders, initialLeaderSlug]
  );

  const [leaderId, setLeaderId] = useState<number>(Number(initialId));
  const [type, setType] = useState<(typeof TYPES)[number]>("Daily Update");
  const [details, setDetails] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneRef, setDoneRef] = useState<number | null>(null);

  const urlValid = /^https?:\/\/.+\..+/i.test(url.trim());
  const detailsValid = details.trim().length >= 20;
  const canSubmit = leaderId > 0 && detailsValid && urlValid && !busy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaderId,
          submissionType: type,
          details: details.trim(),
          evidenceUrl: url.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: number; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? `Submission failed (${res.status})`);
      }
      setDoneRef(data.id ?? null);
      setDetails("");
      setUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (doneRef !== null) {
    return (
      <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden />
        <h2 className="mt-3 font-serif text-xl font-black text-emerald-900">
          Received — thank you.
        </h2>
        <p className="mt-1 text-sm text-emerald-900">
          Your submission was logged as{" "}
          <strong>reference #KYK-{String(doneRef).padStart(4, "0")}</strong> and is now in the
          moderation queue. Nothing is published before a human editor checks the source.
        </p>
        <p className="mt-3 text-[11px] text-emerald-800">
          Right of reply? We publish corrections alongside the original entry — usually within
          two working days.
        </p>
        <button
          onClick={() => setDoneRef(null)}
          className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
        >
          Submit another
        </button>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-[#1E293B] focus:ring-2 focus:ring-[#1E293B]/20";

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
            Leader concerned *
          </span>
          <select
            value={leaderId}
            onChange={(e) => setLeaderId(Number(e.target.value))}
            required
            className={inputCls}
          >
            {leaders.map((l) => (
              <option key={l.id} value={l.id}>
                {l.fullName.replace(/^(Dr|Hon)\.?\s*/, "")}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
            Submission type *
          </span>
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className={inputCls}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500">
          <span>Details (what happened, date, venue) *</span>
          <span className={detailsValid ? "text-emerald-700" : "text-slate-400"}>
            {details.trim().length}/20+
          </span>
        </span>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          required
          minLength={20}
          rows={5}
          placeholder="e.g. On 12 Jan 2027 the senator addressed a town-hall at … The reported remarks were … A public recording is at the linked URL."
          className={inputCls}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
          Evidence URL * — must be public &amp; verifiable
        </span>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          placeholder="https://nation.africa/… or https://kenyalaw.org/…"
          className={inputCls}
          inputMode="url"
        />
        {url.length > 0 && !urlValid && (
          <span className="mt-1 block text-[11px] font-semibold text-red-600">
            Enter a full URL starting with http:// or https://
          </span>
        )}
      </label>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E293B] px-5 py-3 text-sm font-bold text-[#F8FAFC] shadow-sm transition-all enabled:hover:-translate-y-0.5 enabled:hover:bg-[#334155] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Sending…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden />
            Submit for moderation
          </>
        )}
      </button>
      <p className="text-center text-[10px] font-medium text-slate-400">
        By submitting you confirm the details are accurate to the best of your knowledge.
        False evidence may be referred to the NCIC / DCI.
      </p>
    </form>
  );
}
