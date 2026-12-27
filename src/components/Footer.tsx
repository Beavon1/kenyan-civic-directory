"use client";

import Link from "next/link";
import { ShieldAlert, Landmark, ExternalLink, Vote, Info } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function Footer() {
  const { t } = useLanguage();
  const year = 2027;

  return (
    <footer className="mt-16 bg-slate-950 text-slate-300">
      {/* ── Permanent non-affiliation banner (footer) ─────────────────── */}
      <div className="border-b border-white/10 bg-[#0f3d2e]">
        <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-4 sm:items-center">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#e9c767] sm:mt-0" aria-hidden />
          <p className="text-xs leading-relaxed font-semibold text-[#f5f1e6] sm:text-sm">
            {t("disclaimer")}
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <Vote className="h-5 w-5 text-[#e9c767]" aria-hidden />
            <p className="font-serif text-lg font-black text-white">Know Your Leader</p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">{t("footer_about")}</p>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-slate-400">
            <div className="mb-1 flex items-center gap-1.5 font-bold text-slate-200">
              <Info className="h-3.5 w-3.5" aria-hidden /> IEBC
            </div>
            {t("footer_iebc")}{" "}
            <a
              href="https://www.iebc.or.ke"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#e9c767] underline underline-offset-2 hover:text-white"
            >
              iebc.or.ke <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          </div>
        </div>

        <nav aria-label="Footer navigation">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            {t("footer_explore")}
          </p>
          <ul className="mt-3 grid gap-2 text-sm font-medium">
            <li><Link href="/" className="hover:text-white">Home / Leaders directory</Link></li>
            <li><Link href="/daily-feed" className="hover:text-white">Daily Feed</Link></li>
            <li><Link href="/compare" className="hover:text-white">Compare Leaders</Link></li>
            <li><Link href="/ballot" className="hover:text-white">My Complete 2027 Ballot</Link></li>
            <li><Link href="/leaders" className="hover:text-white">All Tracked Leaders</Link></li>
            <li><Link href="/submit-tip" className="hover:text-white">{t("footer_submit")}</Link></li>
            <li><Link href="/leaders/fred-matiangi" className="hover:text-white">Fred Matiang&apos;i</Link></li>
            <li><Link href="/leaders/edwin-sifuna" className="hover:text-white">Edwin Sifuna</Link></li>
            <li><Link href="/leaders/kalonzo-musyoka" className="hover:text-white">Kalonzo Musyoka</Link></li>
            <li><Link href="/leaders/rigathi-gachagua" className="hover:text-white">Rigathi Gachagua</Link></li>
          </ul>
        </nav>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Method &amp; sources
          </p>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Claims are compiled from court judgments, gazette notices, parliamentary records and
            named newsrooms — BBC News, The Standard, Citizen Digital, People Daily, Nation,
            Africa Confidential, Time News and the Political Parties Disputes Tribunal. Entries are
            dated, sourced and marked <span className="text-emerald-400">Verified</span> or{" "}
            <span className="text-amber-400">Disputed</span>. Unverified claims are quarantined in
            a dedicated, non-indexed tab and are <em>not</em> presented as facts.
          </p>
          <p className="mt-3 text-[11px] text-slate-500">
            Found an error? Use{" "}
            <Link href="/submit-tip" className="font-semibold text-[#e9c767] hover:underline">
              Correction / Right of Reply
            </Link>{" "}
            — campaign teams may respond and we publish corrections with equal prominence.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-[11px] text-slate-500 sm:flex-row">
          <p className="flex items-center gap-1.5">
            <Landmark className="h-3.5 w-3.5" aria-hidden />
            © {year} Know Your Leader · knowyourleader.co.ke
          </p>
          <p>{t("footer_rights")}</p>
        </div>
      </div>
    </footer>
  );
}
