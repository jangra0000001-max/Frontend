import type { Metadata } from "next"
import CmsPageView, { loadCmsPage } from "@/components/cms-page-view"

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await loadCmsPage("terms-and-conditions")
  return {
    title: page?.seoTitle || page?.title || "Terms and Conditions",
    description: page?.seoDescription || "Terms and Conditions for our informational portal.",
  }
}

export default function TermsAndConditionsPage() {
  return <CmsPageView slug="terms-and-conditions" />
}
