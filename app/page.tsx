"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Header from "@/components/header"
import HeroAndBanner, { PortalGameItem } from "@/components/portal/hero-and-banner"
import NoticesAndKhaiwals from "@/components/portal/notices-and-khaiwals"
import LiveTables from "@/components/portal/live-tables"
import ContactAdvertiserBox from "@/components/portal/contact-advertiser-box"
import HistoricalCharts from "@/components/historical-charts"
import InformationalSection, { InfoBlockItem } from "@/components/informational-section"
import FaqSection from "@/components/faq-section"
import LatestBlogs from "@/components/latest-blogs"
import Footer from "@/components/footer"
import { LiveResultsSkeleton, ResultsTablesSkeleton } from "@/components/skeleton-loaders"
import { apiUrl } from "@/lib/api-url"
import { KhaiwalCardRow, SiteConfigRow } from "@/lib/types"

interface PortalPayload {
  siteConfig: SiteConfigRow | null
  heroFeatured: PortalGameItem[]
  specialBanner: PortalGameItem[]
  table1: PortalGameItem[]
  table2: PortalGameItem[]
  allGames: PortalGameItem[]
  khaiwalCards: KhaiwalCardRow[]
  infoBlocks: InfoBlockItem[]
  faqs: any[]
  blogs: any[]
  availableYears: number[]
  istMeta?: {
    today: string
    yesterday: string
    serverTimeISO: string
    version?: number
    configVersion?: number
  }
}

export default function Home() {
  const [portal, setPortal] = useState<PortalPayload | null>(null)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const liveEtagRef = useRef<string | null>(null)
  const configVersionRef = useRef<number | null>(null)

  const fetchPortalData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true)
    try {
      const res = await fetch(apiUrl("/api/portal"), { cache: "no-store" })
      const json = await res.json()
      setNeedsSetup(Boolean(json?.needsSetup))
      if (json.success && json.data) {
        setPortal(json.data)
        configVersionRef.current = json.data?.istMeta?.configVersion ?? null
        liveEtagRef.current = null
      }
    } catch (error) {
      console.error("Error loading portal data:", error)
      setNeedsSetup(true)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  // Lightweight JSON delta poll (~1-2KB with ETag 304 support) instead of re-fetching full portal
  const fetchLiveDelta = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true)
      try {
        const headers: HeadersInit = {}
        if (liveEtagRef.current && !isManual) {
          headers["If-None-Match"] = liveEtagRef.current
        }
        const res = await fetch(apiUrl("/api/portal/live"), {
          cache: "no-store",
          headers,
        })
        if (res.status === 304) {
          setNeedsSetup(false)
          return
        }
        const nextEtag = res.headers.get("etag")
        if (nextEtag) liveEtagRef.current = nextEtag
        const json = await res.json()
        if (json?.success && json?.data) {
          setNeedsSetup(false)
          const nextConfigVersion = json.data?.istMeta?.configVersion ?? null
          if (
            configVersionRef.current !== null &&
            nextConfigVersion !== null &&
            nextConfigVersion !== configVersionRef.current
          ) {
            await fetchPortalData(false)
            return
          }
          setPortal((prev) =>
            prev
              ? {
                  ...prev,
                  heroFeatured: json.data.heroFeatured,
                  specialBanner: json.data.specialBanner,
                  table1: json.data.table1,
                  table2: json.data.table2,
                  allGames: json.data.allGames,
                  istMeta: json.data.istMeta,
                }
              : prev
          )
        }
      } catch (error) {
        console.error("Error polling live results:", error)
      } finally {
        setRefreshing(false)
      }
    },
    [fetchPortalData]
  )

  useEffect(() => {
    fetchPortalData(false)
    // Automatic 30-second lightweight delta polling for live IST reveals
    const poll = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return
      fetchLiveDelta(false)
    }, 30000)
    return () => clearInterval(poll)
  }, [fetchPortalData, fetchLiveDelta])

  const cfg = portal?.siteConfig

  const headerFooterSettings = {
    siteName: cfg?.site_logo_text || "A7SATTA",
    siteTagline: cfg?.site_title || "A7SATTA OFFICIAL",
    siteLogoText: cfg?.site_logo_text || "A7SATTA",
    marqueeText:
      cfg?.marquee_text ||
      "!! DISCLAIMER - This is a non-commercial website. View this site at your own risk. All information on this website is archival reference only.",
    footerContent: cfg?.footer_copyright || "",
    disclaimer: cfg?.footer_disclaimer || "",
  }

  return (
    <div className="min-h-screen bg-white text-[#212529]">
      <Header settings={headerFooterSettings} />

      {needsSetup && (
        <div className="bg-red-700 text-white text-center text-xs sm:text-sm font-bold px-4 py-2.5 border-b-2 border-[#ffd800]">
          Backend server unreachable at{" "}
          <code className="bg-black/40 px-1.5 py-0.5 rounded">{apiUrl("/api/portal")}</code>.
          Start the standalone MongoDB backend with{" "}
          <code className="bg-black/40 px-1.5 py-0.5 rounded">npm run dev:backend</code>.
        </div>
      )}

      <main className="space-y-4">
        {loading ? (
          <>
            <LiveResultsSkeleton />
            <ResultsTablesSkeleton />
          </>
        ) : (
          <>
            <HeroAndBanner
              heroTagline={
                cfg?.hero_top_hindi_tagline ||
                "यहाँ सबसे तेज और सटीक सट्टा रिज़ल्ट अपडेट किए जाते हैं।"
              }
              heroFeatured={portal?.heroFeatured || []}
              specialBanner={portal?.specialBanner || []}
              serverTimeISO={portal?.istMeta?.serverTimeISO}
            />

            <NoticesAndKhaiwals
              whatsappPromoText={cfg?.whatsapp_promo_text}
              whatsappChannelUrl={cfg?.whatsapp_channel_url}
              notice1={cfg?.highlight_notice_1}
              notice1Url={cfg?.highlight_notice_1_url}
              notice2={cfg?.highlight_notice_2}
              notice2Url={cfg?.highlight_notice_2_url}
              khaiwalCards={portal?.khaiwalCards || []}
            />

            <LiveTables table1={portal?.table1 || []} table2={portal?.table2 || []} />

            <ContactAdvertiserBox
              greeting={cfg?.contact_greeting}
              description={cfg?.contact_description}
              personName={cfg?.contact_person_name}
              warningNote={cfg?.contact_warning_note}
              whatsappUrl={cfg?.contact_whatsapp_url}
              telegramUrl={cfg?.contact_telegram_url}
            />
          </>
        )}

        <HistoricalCharts
          games={(portal?.allGames || []).map((g) => ({
            id: g.id,
            name: g.name,
            slug: g.slug,
          }))}
          availableYears={portal?.availableYears || []}
          defaultYear={cfg?.default_chart_year}
        />

        <InformationalSection
          siteName={headerFooterSettings.siteLogoText}
          websiteIntroduction={cfg?.hero_top_hindi_tagline}
          infoBlocks={portal?.infoBlocks || []}
        />

        <FaqSection initialFaqs={portal ? portal.faqs : undefined} />

        <LatestBlogs
          siteName={headerFooterSettings.siteLogoText}
          initialBlogs={portal ? portal.blogs : undefined}
        />
      </main>

      <Footer settings={headerFooterSettings} />

      {/* Floating Refresh Button */}
      <button
        type="button"
        onClick={() => (portal ? fetchLiveDelta(true) : fetchPortalData(true))}
        disabled={refreshing || loading}
        title="Refresh Live Results"
        className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-black text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-full border border-white/20 shadow-lg hover:scale-105 transition-transform disabled:opacity-60"
      >
        <span>Refresh</span>
        <span
          className={`w-7 h-7 rounded-full bg-[#2563eb] text-white flex items-center justify-center text-sm ${
            refreshing ? "animate-spin" : ""
          }`}
          aria-hidden="true"
        >
          ↻
        </span>
      </button>
    </div>
  )
}
