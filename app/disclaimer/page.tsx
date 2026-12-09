import type { Metadata } from "next"
import CmsPageView, { loadCmsPage } from "@/components/cms-page-view"

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await loadCmsPage("disclaimer")
  return {
    title: page?.seoTitle || page?.title || "Legal Disclaimer",
    description:
      page?.seoDescription || "Legal Disclaimer for our non-commercial informational portal.",
  }
}

export default function DisclaimerPage() {
  return <CmsPageView slug="disclaimer" />
}
