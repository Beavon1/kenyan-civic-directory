import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff, RefreshCw, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Offline — You're Not Connected",
  description: "Know Your Leader works offline for previously viewed profiles. Reconnect to refresh the record.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0f3d2e]">
        <WifiOff className="h-7 w-7 text-[#e9c767]" aria-hidden />
      </div>
      <h1 className="mt-4 font-serif text-3xl font-black tracking-tight text-slate-900">
        You&apos;re offline
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Know Your Leader caches profiles you&apos;ve already viewed, so parts of the directory keep
        working without data. New verifications and the Daily Feed need a connection.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0f3d2e] px-5 py-3 text-sm font-bold text-[#f5f1e6] hover:bg-[#155136]"
      >
        <RefreshCw className="h-4 w-4" aria-hidden />
        Retry connection
      </Link>
      <p className="mt-6 flex items-start gap-1.5 text-left text-[10px] leading-relaxed text-slate-400">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Previously viewed profiles remain available from this device&apos;s cache. Nothing you see
        offline is newer than the last sync.
      </p>
    </div>
  );
}
