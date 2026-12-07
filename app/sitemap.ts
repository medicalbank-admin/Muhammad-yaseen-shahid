import type { MetadataRoute } from "next";
import { contentRequest } from "@/lib/content-store";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://yaseen-shahid-one.vercel.app").replace(/\/$/, "");

type SlugRow = { slug: string; updated_at?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/library`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/books`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/journal`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: "yearly", priority: 0.5 },
  ];
  try {
    const [works, entries] = await Promise.all([
      contentRequest<SlugRow[]>("literary_works?select=slug,updated_at&published=eq.true"),
      contentRequest<SlugRow[]>("journal_entries?select=slug,updated_at&published=eq.true"),
    ]);
    for (const work of works) pages.push({ url: `${siteUrl}/library/${work.slug}`, lastModified: work.updated_at || undefined, changeFrequency: "monthly", priority: 0.7 });
    for (const entry of entries) pages.push({ url: `${siteUrl}/journal/${entry.slug}`, lastModified: entry.updated_at || undefined, changeFrequency: "monthly", priority: 0.7 });
  } catch {
    // The static public pages remain discoverable while the database is offline.
  }
  return pages;
}
