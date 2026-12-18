import type { MetadataRoute } from "next";
import { getPlayground, getWork, UNLISTED_PLAYGROUND } from "@/lib/cms";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [work, playground] = await Promise.all([getWork(), getPlayground()]);
  const abs = (path: string) => new URL(path, SITE.url).href;
  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    ...work.map((w) => ({
      url: abs(w.href),
      lastModified: w.updatedAt ? new Date(w.updatedAt) : undefined,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    ...[...playground, ...UNLISTED_PLAYGROUND].map((p) => ({
      url: abs(p.href),
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
