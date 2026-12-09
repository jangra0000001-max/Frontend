import { cache } from "react"
import { serverApiUrl } from "./api-url"
import { DEFAULT_PAGES, DEFAULT_PUBLIC_SETTINGS } from "./defaults"
import { SiteConfigRow } from "./types"

export interface PublicSettingsPayload {
  siteName: string
  siteTagline: string
  siteLogoText: string
  siteDescription: string
  logoUrl: string
  faviconUrl: string
  contactEmail: string
  contactPhone: string
  contactAddress: string
  navigationLinks: { label: string; href: string }[]
  footerContent: string
  websiteIntroduction: string
  disclaimer: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  timezone: string
  maintenanceMode: boolean
  siteConfig: Partial<SiteConfigRow>
}

async function fetchBackendJson<T = any>(path: string, timeoutMs = 4500): Promise<T | null> {
  try {
    const headers: HeadersInit = {}
    if (process.env.INTERNAL_PROXY_SECRET) {
      headers["x-internal-proxy-secret"] = process.env.INTERNAL_PROXY_SECRET
    }
    const res = await fetch(serverApiUrl(path), {
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    })
    const json = await res.json()
    if (res.ok && json?.success && json?.data !== undefined) {
      return json.data as T
    }
  } catch {
    // Graceful fallback during static build or transient backend unavailability
  }
  return null
}

export const getPublicSiteSettings = cache(async (): Promise<PublicSettingsPayload> => {
  const data = await fetchBackendJson<PublicSettingsPayload>("/api/latest-settings", 3000)
  if (data) return data

  return {
    ...DEFAULT_PUBLIC_SETTINGS,
    siteLogoText: "A7SATTA",
    siteConfig: {},
  }
})

export const getServerPortalData = cache(async () => {
  return fetchBackendJson<any>("/api/portal", 5000)
})

export async function getServerMonthlyChart(month: number, year: number) {
  return fetchBackendJson<any>(`/api/charts/monthly?month=${month}&year=${year}`, 5000)
}

export async function getServerYearChartsDirectory() {
  return fetchBackendJson<any>("/api/yearcharts", 5000)
}

export async function getServerYearChartDetail(game: string, year: string) {
  return fetchBackendJson<any>(
    `/api/yearchart/${encodeURIComponent(game)}/${encodeURIComponent(year)}`,
    5000
  )
}

export async function getServerGameHistory(slug: string, year: number) {
  return fetchBackendJson<any>(`/api/game-history/${encodeURIComponent(slug)}?year=${year}`, 5000)
}

export async function getServerPublishedBlogs(limit = 20) {
  const data = await fetchBackendJson<any[]>(`/api/blogs?limit=${limit}`, 4000)
  return Array.isArray(data) ? data : []
}

export async function getPublishedBlogBySlug(slug: string) {
  return fetchBackendJson<any>(`/api/blogs/${encodeURIComponent(slug.toLowerCase())}`, 3000)
}

export async function getCmsPageBySlug(slug: string) {
  const fallback = DEFAULT_PAGES.find((p) => p.slug === slug) || null
  const data = await fetchBackendJson<any>(`/api/pages/${encodeURIComponent(slug)}`, 3000)
  if (data) {
    return {
      slug: data.slug,
      title: data.title,
      content: data.content,
      seoTitle: data.seo_title || data.seoTitle || data.title,
      seoDescription: data.seo_description || data.seoDescription || "",
      isPublished: data.is_published !== false && data.isPublished !== false,
    }
  }
  return fallback
}
