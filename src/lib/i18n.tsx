"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "sw";

const dict = {
  en: {
    nav_home: "Home",
    nav_daily: "Daily Feed",
    nav_compare: "Compare",
    nav_submit: "Submit Tip",
    nav_admin: "Admin",
    my_ballot: "My Ballot",
    tagline: "Kenya 2027 · Know Your Leader",
    hero_kicker: "KENYA 2027 GENERAL ELECTION · CIVIC ACCOUNTABILITY",
    hero_title: "Every aspirant. Every claim. Every source.",
    hero_sub:
      "The independent, source-linked public record of Kenya's 2027 aspirants — careers, achievements, controversies, court cases and verified pledges. Free, non-partisan, no login required.",
    search_placeholder: "Search leaders, parties, counties, offices…",
    filter_office: "Office Sought",
    filter_party: "Party / Movement",
    filter_county: "Home County",
    filter_tier: "Verification Tier",
    filter_all: "All",
    apply_filters: "Apply filters",
    clear_filters: "Clear filters",
    today_activity: "Today's leader activity",
    verified_on: "Last verified",
    view_profile: "View profile",
    compare: "Compare",
    badge_verified: "Verified Record",
    badge_caution: "Active Case / Disputed",
    disclaimer:
      "Independent Civic Accountability Directory — Not affiliated with IEBC, the Government of Kenya, any political party, or any candidate.",
    election_countdown: "Countdown to 10 August 2027",
    days_left: "days left",
    sources_cited: "Every claim links to a public source",
    results_showing: "leaders shown",
    no_results: "No leaders match those filters. Try clearing them.",
    submit_tip: "Submit a tip",
    tab_feed: "Daily Feed",
    tab_record: "Track Record",
    tab_cases: "Cases & Disputes",
    tab_rumours: "Rumours & Fact-Checks",
    footer_explore: "Explore",
    footer_submit: "Submit update",
    footer_about_title: "Why this exists",
    footer_about:
      "Kenya's voters deserve a single, calm place to check who is asking for their vote — built from public records, news reporting and court documents, and open to citizen correction.",
    footer_iebc:
      "For voter registration and official election information, visit the Independent Electoral and Boundaries Commission (IEBC). This directory is not IEBC.",
    footer_rights: "Built for Kenyan voters ahead of the August 2027 General Election.",
  },
  sw: {
    nav_home: "Nyumbani",
    nav_daily: "Habari za Leo",
    nav_compare: "Linganisha",
    nav_submit: "Tuma Taarifa",
    nav_admin: "Msimamizi",
    my_ballot: "Kura Yangu",
    tagline: "Kenya 2027 · Mwjue Kiongozi",
    hero_kicker: "UCHAGUZI MKUU KENYA 2027 · UWAJIBIKAJI WA KIJAMII",
    hero_title: "Kila mgombea. Kila madai. Kila chanzo.",
    hero_sub:
      "Rekodi huru na yenye vyanzo vya wagombea wa Kenya 2027 — taaluma, mafanikio, utata, kesi za mahakama na ahadi zilizothibitishwa. Bure, bila upendeleo, bila kujiandikisha.",
    search_placeholder: "Tafuta viongozi, vyama, kaunti, wadhifa…",
    filter_office: "Wadhifa Unaotarajiwa",
    filter_party: "Chama / Umoja",
    filter_county: "Kaunti ya Nyumbani",
    filter_tier: "Kiwango cha Uthibitisho",
    filter_all: "Vyote",
    apply_filters: "Chuja",
    clear_filters: "Futa vichujio",
    today_activity: "Shughuli za viongozi leo",
    verified_on: "Ilithibitishwa mara ya mwisho",
    view_profile: "Angalia wasifu",
    compare: "Linganisha",
    badge_verified: "Rekodi Iliyothibitishwa",
    badge_caution: "Kesi / Utata Unaoendelea",
    disclaimer:
      "Orodha huru ya Uwajibikaji wa Viongozi — Haihusiani na IEBC, Serikali ya Kenya, chama chochote cha siasa, au mgombea yeyote.",
    election_countdown: "Siku hadi 10 Agosti 2027",
    days_left: "siku zimebaki",
    sources_cited: "Kila dai linaelekeza chanzo cha umma",
    results_showing: "viongozi wanaoonyeshwa",
    no_results: "Hakuna kiongozi anayelingana na vichujio hivyo.",
    submit_tip: "Wasilisha taarifa",
    tab_feed: "Matukio ya Kila Siku",
    tab_record: "Rekodi ya Utendaji",
    tab_cases: "Kesi na Utata",
    tab_rumours: "Uvumi na Uhakikisho",
    footer_explore: "Gundua",
    footer_submit: "Wasilisha taarifa",
    footer_about_title: "Kwa nini ipo",
    footer_about:
      "Wapiga kura wa Kenya wanastahili mahali pamoja pake kupanua ujuzi wa wale wanaotafuta kura zao — kujengwa kutoka rekodi za umma, ripoti za habari na nyaraka za mahakama, na kufunguliwa kwa masahihisho ya raia.",
    footer_iebc:
      "Kwa usajili wa wapiga kura na taarifa rasmi za uchaguzi, tembelea Independent Electoral and Boundaries Commission (IEBC). Orodha hii si IEBC.",
    footer_rights: "Imejengwa kwa wapiga kura wa Kenya kuelekea Uchaguzi Mkuu wa Agosti 2027.",
  },
} as const;

export type DictKey = keyof (typeof dict)["en"];

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: DictKey) => string;
}

const LangContext = createContext<LangContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => dict.en[key],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem("kyk-lang");
    if (stored === "en" || stored === "sw") setLangState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "sw" ? "sw" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem("kyk-lang", l);
    } catch {
      /* private mode */
    }
  }, []);

  const t = useCallback((key: DictKey) => dict[lang][key] ?? dict.en[key], [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LangContext);
}
