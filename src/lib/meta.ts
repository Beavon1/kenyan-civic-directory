/* Pure, client-safe badge metadata (no server imports). */

export type VerificationTier = "verified" | "caution";

export function tierClasses(tier: VerificationTier) {
  return tier === "verified"
    ? "bg-emerald-50 text-emerald-900 border-emerald-300"
    : "bg-amber-50 text-amber-900 border-amber-300";
}

export function tierDot(tier: VerificationTier) {
  return tier === "verified" ? "bg-emerald-600" : "bg-amber-500";
}

export function caseStatusTone(status: string): string {
  switch (status) {
    case "Active / Pending":
      return "bg-red-50 text-red-800 border-red-300";
    case "Appealed":
      return "bg-amber-50 text-amber-900 border-amber-300";
    case "Ruling Delivered":
      return "bg-slate-100 text-slate-800 border-slate-300";
    case "Dismissed / Set Aside":
      return "bg-emerald-50 text-emerald-900 border-emerald-300";
    case "Unconfirmed Filing":
      return "bg-orange-50 text-orange-900 border-orange-300 border-dashed";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function rumourStatusTone(status: string): string {
  switch (status) {
    case "Debunked":
      return "bg-emerald-50 text-emerald-900 border-emerald-300";
    case "Partially True":
      return "bg-amber-50 text-amber-900 border-amber-300";
    case "Under Fact-Check":
      return "bg-orange-50 text-orange-900 border-orange-300";
    case "Unverified Rumour":
    default:
      return "bg-red-50 text-red-800 border-red-300";
  }
}

export function verificationStatusTone(status: string): string {
  return status === "Verified"
    ? "bg-emerald-50 text-emerald-900 border-emerald-300"
    : "bg-amber-50 text-amber-900 border-amber-300";
}

export function bidStatusTone(status: string): string {
  switch (status) {
    case "Incumbent":
      return "bg-sky-50 text-sky-900 border-sky-300";
    case "Declared":
      return "bg-[#1E293B] text-[#F8FAFC] border-[#1E293B]";
    case "Exploring":
    default:
      return "bg-white text-slate-700 border-slate-300";
  }
}

export function initialsOf(fullName: string): string {
  const cleaned = (typeof fullName === "string" ? fullName : "")
    .replace(/\b(Dr|Hon|Mr|Mrs|Ms|Prof|Eng)\.?\s*/gi, "")
    .replace(/[().,]/g, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KY";
  const first = parts[0][0] ?? "K";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "Y";
  return (first + last).toUpperCase();
}

/**
 * Parse a DB date value (YYYY-MM-DD string, ISO string or Date) without ever
 * throwing. Returns null for empty/invalid input so callers can fall back to
 * a placeholder instead of rendering "Invalid Date" or crashing on
 * `value + "T00:00:00Z"` string concatenation.
 */
export function parseDbDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== "string" || !value.trim()) return null;
  const text = value.trim();
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(text)
    ? new Date(`${text}T00:00:00Z`)
    : new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Locale date label for a DB date value; `fallback` when missing/invalid. */
export function dbDateLabel(
  value: unknown,
  options?: Intl.DateTimeFormatOptions,
  fallback = ""
): string {
  const date = parseDbDate(value);
  if (!date) return fallback;
  try {
    return date.toLocaleDateString("en-KE", options);
  } catch {
    return fallback;
  }
}

/** YYYY-MM-DD string for a DB date value (for <time dateTime>), or "". */
export function dbDateString(value: unknown): string {
  const date = parseDbDate(value);
  return date ? date.toISOString().slice(0, 10) : "";
}

export const AVATAR_HUES = [
  "bg-[#1E293B]",
  "bg-[#1e3a5f]",
  "bg-[#4a2c6d]",
  "bg-[#5b3a1e]",
  "bg-[#274156]",
] as const;

export function avatarHue(seed: string) {
  const text = typeof seed === "string" ? seed : "";
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return AVATAR_HUES[h % AVATAR_HUES.length];
}

/* ── 2027-elective-levels vocabulary ─────────────────────────────── */
export const SEAT_LEVELS = [
  "President",
  "Governor",
  "Senator",
  "Woman Representative",
  "MP",
  "MCA",
] as const;
export type SeatLevel = (typeof SEAT_LEVELS)[number];

export const VYING_SEAT_LEVELS = [...SEAT_LEVELS, "Not Vying / Unconfirmed"] as const;

export const CURRENT_ROLE_STATUSES = [
  "Incumbent",
  "Former Officeholder",
  "First-Time Aspirant",
  "Appointed Official",
] as const;

export const IEBC_STATUSES = [
  "Aspirant (Pre-Nomination)",
  "Party Nominee",
  "Independent Aspirant",
  "IEBC Cleared",
] as const;

export function seatLevelTone(level: string): string {
  switch (level) {
    case "President":
      return "bg-[#1E293B] text-[#F8FAFC] border-[#1E293B]";
    case "Governor":
      return "bg-emerald-800 text-white border-emerald-800";
    case "Senator":
      return "bg-sky-800 text-white border-sky-800";
    case "Woman Representative":
      return "bg-fuchsia-800 text-white border-fuchsia-800";
    case "MP":
      return "bg-amber-700 text-white border-amber-700";
    case "MCA":
      return "bg-slate-600 text-white border-slate-600";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

export function iebcTone(status: string): string {
  switch (status) {
    case "IEBC Cleared":
      return "bg-emerald-50 text-emerald-900 border-emerald-300";
    case "Party Nominee":
      return "bg-sky-50 text-sky-900 border-sky-300";
    case "Independent Aspirant":
      return "bg-violet-50 text-violet-900 border-violet-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

export function roleStatusTone(status: string): string {
  switch (status) {
    case "Incumbent":
      return "bg-emerald-50 text-emerald-900 border-emerald-300";
    case "Former Officeholder":
      return "bg-amber-50 text-amber-900 border-amber-300";
    case "Appointed Official":
      return "bg-sky-50 text-sky-900 border-sky-300";
    default:
      return "bg-white text-slate-700 border-slate-300";
  }
}
