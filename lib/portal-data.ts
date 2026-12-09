import { apiUrl } from './api-url'
import { DEFAULT_PAGES, DEFAULT_PUBLIC_SETTINGS } from './defaults'
import { SiteConfigRow } from './types'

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

export async function getPublicSiteSettings(): Promise<PublicSettingsPayload> {
  try {
    const res = await fetch(apiUrl('/api/latest-settings'), {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    const json = await res.json()
    if (res.ok && json?.success && json?.data) {
      return json.data as PublicSettingsPayload
    }
  } catch {
    // Fallback cleanly if backend isn't running during static build
  }

  return {
    ...DEFAULT_PUBLIC_SETTINGS,
    siteLogoText: 'A7SATTA',
    siteConfig: {},
  }
}

export async function getPublishedBlogBySlug(slug: string) {
  try {
    const res = await fetch(apiUrl(`/api/blogs/${encodeURIComponent(slug.toLowerCase())}`), {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    const json = await res.json()
    if (res.ok && json?.success && json?.data) return json.data
  } catch {
    return null
  }
  return null
}

export async function getCmsPageBySlug(slug: string) {
  const fallback = DEFAULT_PAGES.find((p) => p.slug === slug) || null
  try {
    const res = await fetch(apiUrl(`/api/pages/${encodeURIComponent(slug)}`), {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    const json = await res.json()
    if (res.ok && json?.success && json?.data) {
      const data = json.data
      return {
        slug: data.slug,
        title: data.title,
        content: data.content,
        seoTitle: data.seo_title || data.seoTitle || data.title,
        seoDescription: data.seo_description || data.seoDescription || '',
        isPublished: data.is_published !== false && data.isPublished !== false,
      }
    }
  } catch {
    return fallback
  }
  return fallback
}
