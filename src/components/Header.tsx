"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, Menu, X, SearchCheck, Flag } from "lucide-react";
import { useLanguage, type Lang } from "@/lib/i18n";

export default function Header() {
  const { t, lang, setLang } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: t("nav_home") },
    { href: "/daily-feed", label: t("nav_daily") },
    { href: "/compare", label: t("nav_compare") },
    { href: "/ballot", label: t("my_ballot") },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const LangToggle = ({ className = "" }: { className?: string }) => (
    <div
      role="group"
      aria-label="Language / Lugha"
      className={`inline-flex items-center rounded-full border border-slate-300 bg-white p-0.5 text-[11px] font-bold ${className}`}
    >
      {(["en", "sw"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-colors ${
            lang === l ? "bg-[#0f3d2e] text-[#f5f1e6]" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {l === "en" ? "EN" : "SW"}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-50">
      {/* ── Permanent non-affiliation banner (header) ─────────────────── */}
      <div className="bg-[#0f3d2e] text-[#f5f1e6]">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-3 py-1.5 text-center">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#e9c767]" aria-hidden />
          <p className="text-[10px] leading-snug font-medium sm:text-[11px]">
            {t("disclaimer")}
          </p>
        </div>
      </div>

      {/* ── Main navbar ───────────────────────────────────────────────── */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:h-16 sm:px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Know Your Leader — home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/icon-192.png"
              alt="Know Your Leader emblem"
              className="h-9 w-9 shrink-0 rounded-xl border border-[#0f3d2e]/20 object-cover sm:h-10 sm:w-10"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-serif text-[15px] font-black tracking-tight text-[#0f3d2e] sm:text-lg">
                Know Your Leader
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500 sm:text-[10px]">
                Kenya 2027 · Mwjue Kiongozi
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  isActive(l.href)
                    ? "bg-[#0f3d2e]/10 text-[#0f3d2e]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <LangToggle className="ml-2" />
            <Link
              href="/submit-tip"
              className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#0f3d2e] px-3.5 py-2 text-sm font-bold text-[#f5f1e6] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#155136]"
            >
              <Flag className="h-4 w-4" aria-hidden />
              {t("nav_submit")}
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2 md:hidden">
            <LangToggle />
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile panel */}
        {open && (
          <div className="border-t border-slate-200 bg-white md:hidden">
            <div className="mx-auto grid max-w-6xl gap-1 px-3 py-3">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold ${
                    isActive(l.href) ? "bg-[#0f3d2e]/10 text-[#0f3d2e]" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <SearchCheck className="h-4 w-4 text-slate-400" aria-hidden />
                  {l.label}
                </Link>
              ))}
              <Link
                href="/submit-tip"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-[#0f3d2e] px-3 py-3 text-sm font-bold text-[#f5f1e6]"
              >
                <Flag className="h-4 w-4" aria-hidden />
                {t("nav_submit")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
