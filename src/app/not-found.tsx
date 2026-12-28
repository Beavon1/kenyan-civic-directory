import Link from "next/link";
import { FileQuestion, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <FileQuestion className="h-14 w-14 text-slate-300" aria-hidden />
      <h1 className="mt-4 font-serif text-3xl font-black tracking-tight text-slate-900">
        404 — That page isn&apos;t in the record
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The profile or page you asked for doesn&apos;t exist (yet). The 2027 aspirant tracking set is
        deliberately small and fully sourced — we don&apos;t invent entries.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-[#1E293B] px-4 py-2.5 text-sm font-bold text-[#F8FAFC] hover:bg-[#334155]">
          <Home className="h-4 w-4" aria-hidden />
          Back to directory
        </Link>
        <Link href="/daily-feed" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-[#1E293B]">
          <Search className="h-4 w-4" aria-hidden />
          Browse daily feed
        </Link>
      </div>
    </div>
  );
}
