import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getPublicSiteSettings, getPublishedBlogBySlug } from "@/lib/portal-data"
import { sanitizeRichText } from "@/lib/validation"
import Header from "@/components/header"
import Footer from "@/components/footer"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const blog = await getPublishedBlogBySlug(slug)
  if (!blog) return { title: "Article Not Found" }
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://a7-satta.com"
  return {
    title: blog.seo_title || blog.title,
    description: blog.seo_description || blog.excerpt,
    alternates: { canonical: `${baseUrl}/blog/${blog.slug}` },
    openGraph: {
      title: blog.seo_title || blog.title,
      description: blog.seo_description || blog.excerpt,
      type: "article",
    },
  }
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [blog, settings] = await Promise.all([
    getPublishedBlogBySlug(slug),
    getPublicSiteSettings(),
  ])

  if (!blog) {
    notFound()
  }

  const cleanContent = sanitizeRichText(blog.content || "")

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 py-8 px-3 sm:px-6">
        <article className="ref-container max-w-4xl mx-auto space-y-5">
          <div className="text-xs font-semibold text-gray-600 flex items-center gap-2">
            <Link href="/" className="hover:underline text-black">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:underline text-black">
              Blog
            </Link>
            <span>/</span>
            <span className="text-black font-bold">{blog.title}</span>
          </div>

          <div className="ref-gold-bar border border-[#333333] py-4 px-5 text-left">
            <h1 className="text-xl sm:text-2xl font-extrabold uppercase text-black">
              {blog.title}
            </h1>
            <div className="text-xs font-bold text-black/80 mt-1">
              By {blog.author || "Editorial Team"} •{" "}
              {blog.published_at
                ? new Date(blog.published_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : ""}
            </div>
          </div>

          {blog.cover_image && (
            <div className="border border-[#333333] overflow-hidden max-h-[360px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={blog.cover_image}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div
            className="border border-[#333333] bg-white p-5 sm:p-8 text-sm sm:text-base leading-relaxed space-y-4 prose max-w-none"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />
        </article>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
