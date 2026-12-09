import Link from "next/link"

interface FooterProps {
  settings?: {
    siteName?: string
    siteDescription?: string
    footerContent?: string
    disclaimer?: string
    contactEmail?: string
    contactPhone?: string
  } | null
}

export default function Footer({ settings }: FooterProps) {
  const siteName = settings?.siteName || "A7 Satta"
  const currentYear = new Date().getFullYear()
  const disclaimer =
    settings?.disclaimer ||
    "!! DISCLAIMER - This is a non-commercial informational website. Please view this site at your own risk. All information is shown for historical and archival reference only. We do not facilitate, promote, or support gambling, betting, or illegal activity. We respect all applicable laws. If you do not agree with our disclaimer, please exit this site immediately."

  const footerLinks = [
    { label: "About Us", href: "/about-us" },
    { label: "Contact Us", href: "/contact" },
    { label: "Charts", href: "/yearchart" },
    { label: "Blog", href: "/blog" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-and-conditions" },
    { label: "Disclaimer", href: "/disclaimer" },
  ]

  return (
    <footer className="w-full">
      {/* Top Footer Links Bar */}
      <div className="bg-black text-[#ffd800] py-7 px-4 text-center border-t border-neutral-800">
        <div className="ref-container flex flex-wrap justify-center items-center gap-4 sm:gap-6">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[#ffd800] hover:underline font-bold text-xs sm:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <p className="ref-container max-w-3xl mx-auto text-xs text-gray-300 mt-4 leading-relaxed">
          {settings?.footerContent ||
            `${siteName} is an informational archival portal providing verified daily result updates and historical record charts for reference purposes only.`}
        </p>
      </div>

      {/* Copyright Strip */}
      <div className="bg-[#ffd800] text-black py-2.5 px-4 text-center font-bold text-xs sm:text-sm">
        © {currentYear} {siteName} All Rights Reserved
      </div>

      {/* Legal Disclaimer Strip */}
      <div className="bg-black text-[#ffd800] pt-6 pb-16 px-4 text-center">
        <div className="ref-container max-w-5xl mx-auto text-xs font-bold leading-relaxed">
          {disclaimer}
        </div>
      </div>
    </footer>
  )
}
