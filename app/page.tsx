import Header from "@/components/header"
import HeroAndBanner, { PortalGameItem } from "@/components/portal/hero-and-banner"
import NoticesAndKhaiwals from "@/components/portal/notices-and-khaiwals"
import LiveTables from "@/components/portal/live-tables"
import ContactAdvertiserBox from "@/components/portal/contact-advertiser-box"
import HistoricalCharts from "@/components/historical-charts"
import InformationalSection from "@/components/informational-section"
import FaqSection from "@/components/faq-section"
import LatestBlogs from "@/components/latest-blogs"
import Footer from "@/components/footer"
import PortalRefreshBar from "@/components/portal/portal-refresh-bar"
import { getISTDateISO } from "@/lib/ist"
import { getServerMonthlyChart, getServerPortalData } from "@/lib/portal-data"

export const dynamic = "force-dynamic"

interface HomePageProps {
  searchParams: Promise<{ month?: string; year?: string }>
}

export default async function Home({ searchParams }: HomePageProps) {
  const sp = await searchParams
  const todayIST = getISTDateISO(0)
  const defaultYear = Number(todayIST.slice(0, 4))
  const defaultMonth = Number(todayIST.slice(5, 7))

  const parsedMonth = Number(sp?.month)
  const parsedYear = Number(sp?.year)
  const selectedMonth =
    Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : defaultMonth
  const selectedYear =
    Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : defaultYear

  const [portal, monthlyChart] = await Promise.all([
    getServerPortalData(),
    getServerMonthlyChart(selectedMonth, selectedYear),
  ])

  const cfg = portal?.siteConfig || null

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

  const allGames: PortalGameItem[] = portal?.allGames || []

  return (
    <div className="min-h-screen bg-white text-[#212529]">
      <Header settings={headerFooterSettings} />

      <main className="space-y-4">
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

        <HistoricalCharts
          games={allGames.map((g) => ({
            id: g.id,
            name: g.name,
            slug: g.slug,
          }))}
          availableYears={portal?.availableYears || []}
          defaultYear={cfg?.default_chart_year || defaultYear}
          initialChart={monthlyChart}
        />

        <InformationalSection
          siteName={headerFooterSettings.siteLogoText}
          websiteIntroduction={cfg?.hero_top_hindi_tagline}
          infoBlocks={portal?.infoBlocks || []}
        />

        <FaqSection initialFaqs={portal?.faqs || []} />

        <LatestBlogs
          siteName={headerFooterSettings.siteLogoText}
          initialBlogs={portal?.blogs || []}
        />
      </main>

      <Footer settings={headerFooterSettings} />
      <PortalRefreshBar />
    </div>
  )
}
