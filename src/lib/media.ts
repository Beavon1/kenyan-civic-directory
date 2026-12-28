/* Pure, client-safe helpers for leader photos and campaign events. */

// Only photos hosted on these origins are rendered through next/image.
// Keep in sync with `images.remotePatterns` in next.config.ts.
export const PHOTO_ALLOWED_HOSTS = ["upload.wikimedia.org"] as const;

export interface PhotoFields {
  photoUrl?: string | null;
  photoVerifiedAt?: Date | string | null;
  photoStatus?: string | null;
}

/**
 * A photo is shown only when it is verified AND hosted on an allowed origin;
 * otherwise the caller renders the Kenyan flag-ring monogram fallback.
 *
 * Verification is signalled either by photo_verified_at being set or by
 * photo_status = "verified" (rows seeded/migrated under only one convention
 * exist in the wild). An explicit photo_status of "unverified_portrait"
 * always wins and hides the photo. Missing photo_* columns (older deployed
 * schemas, normalised to empty/default fields by the query layer) therefore
 * cleanly fall back instead of breaking next/image.
 */
export function renderablePhotoUrl(leader: PhotoFields): string | null {
  const photoUrl =
    typeof leader?.photoUrl === "string" ? leader.photoUrl.trim() : "";
  if (!photoUrl) return null;
  if (leader.photoStatus === "unverified_portrait") return null;
  const verified =
    Boolean(leader.photoVerifiedAt) || leader.photoStatus === "verified";
  if (!verified) return null;
  try {
    const url = new URL(photoUrl);
    if (url.protocol !== "https:") return null;
    if (!(PHOTO_ALLOWED_HOSTS as readonly string[]).includes(url.hostname.toLowerCase())) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export type CampaignEventStatus = "completed" | "upcoming" | "postponed" | "unconfirmed";

export const HAPPENED_STATUSES: CampaignEventStatus[] = ["completed"];
export const UPCOMING_STATUSES: CampaignEventStatus[] = ["upcoming", "postponed", "unconfirmed"];

export function eventStatusLabel(status: string): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "upcoming":
      return "Upcoming";
    case "postponed":
      return "Postponed";
    case "unconfirmed":
      return "Unconfirmed";
    default:
      return status;
  }
}

export function eventStatusTone(status: string): string {
  switch (status) {
    case "completed":
      return "bg-emerald-50 text-emerald-900 border-emerald-300";
    case "upcoming":
      return "bg-sky-50 text-sky-900 border-sky-300";
    case "postponed":
      return "bg-amber-50 text-amber-900 border-amber-300";
    case "unconfirmed":
    default:
      return "bg-slate-100 text-slate-700 border-slate-300 border-dashed";
  }
}
