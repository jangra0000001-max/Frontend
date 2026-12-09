import type { Metadata } from "next"
import Link from "next/link"
import { Phone, Mail, Clock, MessageCircle, MapPin } from "lucide-react"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { getCmsPageBySlug, getPublicSiteSettings } from "@/lib/portal-data"
import { sanitizeRichText } from "@/lib/validation"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageDoc] = await Promise.all([
    getPublicSiteSettings(),
    getCmsPageBySlug("contact-us"),
  ])
  return {
    title: `${pageDoc?.title || "Contact Us"} | ${settings.siteName}`,
    description:
      pageDoc?.seoDescription ||
      `Reach out for record correction requests or informational support on ${settings.siteName}.`,
  }
}

export default async function ContactPage() {
  const [settings, pageDoc] = await Promise.all([
    getPublicSiteSettings(),
    getCmsPageBySlug("contact-us"),
  ])

  const cfg = settings?.siteConfig || {}

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 py-8 px-3 sm:px-6">
        <div className="ref-container max-w-4xl mx-auto space-y-6">
          <div className="ref-gold-bar border border-[#333333] py-5 px-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase text-black">
              {pageDoc?.title || "Contact Us"}
            </h1>
            <p className="text-xs sm:text-sm font-bold text-black/80 mt-1">
              Reach out for record correction requests or informational support
            </p>
          </div>

          {pageDoc?.content && (
            <div
              className="border border-[#333333] bg-white p-5 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizeRichText(pageDoc.content) }}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#333333] bg-[#ffd800] p-6 flex flex-col items-center text-center gap-2">
              <Mail className="w-8 h-8 text-black" />
              <h2 className="font-extrabold text-base uppercase">Email Support</h2>
              <p className="text-sm font-bold">
                {settings?.contactEmail || "support@a7-satta.com"}
              </p>
            </div>

            <div className="border border-[#333333] bg-white p-6 flex flex-col items-center text-center gap-2">
              <Phone className="w-8 h-8 text-black" />
              <h2 className="font-extrabold text-base uppercase">Contact Person</h2>
              <p className="text-sm font-bold">
                {cfg.contact_person_name || settings?.contactPhone || "ARUN BHAI"}
              </p>
            </div>

            <div className="border border-[#333333] bg-white p-6 flex flex-col items-center text-center gap-2">
              <MapPin className="w-8 h-8 text-black" />
              <h2 className="font-extrabold text-base uppercase">Location</h2>
              <p className="text-sm font-bold">{settings?.contactAddress || "New Delhi, India"}</p>
            </div>

            <div className="border border-[#333333] bg-[#ffd800] p-6 flex flex-col items-center text-center gap-2">
              <Clock className="w-8 h-8 text-black" />
              <h2 className="font-extrabold text-base uppercase">Support Hours</h2>
              <p className="text-sm font-bold">24/7 Informational Support (IST)</p>
            </div>
          </div>

          {(cfg.contact_whatsapp_url || cfg.contact_telegram_url) && (
            <div className="border border-[#333333] bg-black text-white p-6 text-center space-y-3">
              <MessageCircle className="w-8 h-8 text-[#ffd800] mx-auto" />
              <div className="font-bold text-base">
                {cfg.contact_person_name || "Official Contact Channels"}
              </div>
              {cfg.contact_description && (
                <p className="text-xs text-gray-300 max-w-xl mx-auto">{cfg.contact_description}</p>
              )}
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                {cfg.contact_whatsapp_url && (
                  <Link
                    href={cfg.contact_whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-[#16a34a] text-white font-bold text-sm px-6 py-2 rounded-full"
                  >
                    WhatsApp Chat
                  </Link>
                )}
                {cfg.contact_telegram_url && (
                  <Link
                    href={cfg.contact_telegram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-[#0284c7] text-white font-bold text-sm px-6 py-2 rounded-full"
                  >
                    Telegram Join
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
