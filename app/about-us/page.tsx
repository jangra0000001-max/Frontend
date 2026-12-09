import type { Metadata } from "next"
import CmsPageView, { loadCmsPage } from "@/components/cms-page-view"

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await loadCmsPage("about-us")
  return {
    title: page?.seoTitle || page?.title || "About Us",
    description: page?.seoDescription || "About our read-only informational archive portal.",
  }
}

export default function AboutUsPage() {
  return <CmsPageView slug="about-us" />
}
