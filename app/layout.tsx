import type React from "react"
import type { Metadata, Viewport } from "next"
import "./globals.css"
import { getPublicSiteSettings } from "@/lib/portal-data"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffd800",
}

async function getSiteSettings() {
  return getPublicSiteSettings()
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://a7-satta.com"

  return {
    title: settings.seoTitle || settings.siteName,
    description: settings.seoDescription || settings.siteDescription,
    keywords: settings.seoKeywords,
    robots: "index, follow",
    alternates: {
      canonical: baseUrl,
    },
    icons: {
      icon: settings.faviconUrl || "/icon.svg",
    },
    openGraph: {
      title: settings.seoTitle || settings.siteName,
      description: settings.seoDescription || settings.siteDescription,
      type: "website",
      locale: "en_IN",
      siteName: settings.siteName,
      url: baseUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle || settings.siteName,
      description: settings.seoDescription || settings.siteDescription,
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSiteSettings()
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://a7-satta.com"

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.siteName,
    url: baseUrl,
    description: settings.seoDescription || settings.siteDescription,
  }

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
