import type { Metadata } from "next"
import CmsPageView, { loadCmsPage } from "@/components/cms-page-view"

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await loadCmsPage("privacy-policy")
  return {
    title: page?.seoTitle || page?.title || "Privacy Policy",
    description: page?.seoDescription || "Privacy Policy for our informational portal.",
  }
}

export default function PrivacyPolicyPage() {
  return <CmsPageView slug="privacy-policy" />
}
