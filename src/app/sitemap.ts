import type { MetadataRoute } from "next";
import { getDb } from "@/db";
import { leaders } from "@/db/schema";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/compare`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/ballot`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/leaders`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/daily-feed`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/submit-tip`, changeFrequency: "monthly", priority: 0.6 },
  ];

  let profileRoutes: MetadataRoute.Sitemap = [];
  try {
    const rows = await getDb()
      .select({ slug: leaders.slug, lastVerifiedDate: leaders.lastVerifiedDate })
      .from(leaders);
    profileRoutes = rows.map((r) => ({
      url: `${SITE_URL}/leaders/${r.slug}`,
      lastModified: new Date(r.lastVerifiedDate + "T00:00:00Z"),
      changeFrequency: "daily" as const,
      priority: 0.9,
    }));
  } catch {
    // DB unavailable at build/request time — serve static routes only
  }

  return [...staticRoutes, ...profileRoutes];
}
