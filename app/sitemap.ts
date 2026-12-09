import type { MetadataRoute } from "next"
import { apiUrl } from "@/lib/api-url"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://a7-satta.com"
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: `${baseUrl}/yearchart`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/about-us`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/terms-and-conditions`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/disclaimer`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ]

  try {
    const [chartsRes, blogsRes] = await Promise.all([
      fetch(apiUrl("/api/yearcharts"), { cache: "no-store", signal: AbortSignal.timeout(2500) }).then((r) => r.json()).catch(() => null),
      fetch(apiUrl("/api/blogs?limit=50"), { cache: "no-store", signal: AbortSignal.timeout(2500) }).then((r) => r.json()).catch(() => null),
    ])

    const recordRoutes: MetadataRoute.Sitemap = (chartsRes?.data?.allGames || []).map(
      (slug: string) => ({
        url: `${baseUrl}/record/${slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      })
    )

    const blogRoutes: MetadataRoute.Sitemap = (blogsRes?.data || []).map((b: any) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: b.updated_at || b.published_at ? new Date(b.updated_at || b.published_at) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    }))

    return [...staticRoutes, ...recordRoutes, ...blogRoutes]
  } catch {
    return staticRoutes
  }
}
