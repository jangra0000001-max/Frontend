import Link from "next/link"
import { notFound } from "next/navigation"
import { getCmsPageBySlug, getPublicSiteSettings } from "@/lib/portal-data"
import { sanitizeRichText } from "@/lib/validation"
import Header from "@/components/header"
import Footer from "@/components/footer"

export async function loadCmsPage(slug: string) {
  const [page, settings] = await Promise.all([
    getCmsPageBySlug(slug),
    getPublicSiteSettings(),
  ])
  return { page, settings }
}

export default async function CmsPageView({ slug }: { slug: string }) {
  const { page, settings } = await loadCmsPage(slug)

  if (!page || page.isPublished === false) {
    notFound()
  }

  const safeHtml = sanitizeRichText(page.content || "")

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 py-8 px-3 sm:px-6">
        <div className="ref-container max-w-4xl mx-auto space-y-5">
          <div className="text-xs font-semibold text-gray-600 flex items-center gap-2">
            <Link href="/" className="hover:underline text-black">
              Home
            </Link>
            <span>/</span>
            <span className="text-black font-bold">{page.title}</span>
          </div>

          <div className="ref-gold-bar border border-[#333333] py-4 px-5 text-left">
            <h1 className="text-xl sm:text-2xl font-extrabold uppercase text-black">
              {page.title}
            </h1>
          </div>

          <div
            className="border border-[#333333] bg-white p-5 sm:p-8 text-sm sm:text-base leading-relaxed space-y-4"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
