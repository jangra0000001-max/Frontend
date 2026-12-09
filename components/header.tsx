"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface NavItem {
  label: string
  href: string
}

interface HeaderProps {
  settings?: {
    siteName?: string
    siteTagline?: string
    siteLogoText?: string
    siteDescription?: string
    marqueeText?: string
    logoUrl?: string
    navigationLinks?: NavItem[]
  } | null
}

const DEFAULT_NAV: NavItem[] = [
  { label: "A7SATTA", href: "/" },
  { label: "CHART", href: "/yearchart" },
  { label: "CONTACT", href: "/contact" },
  { label: "LOGIN", href: "/login" },
]

export default function Header({ settings }: HeaderProps) {
  const pathname = usePathname()
  const logoText = (settings?.siteLogoText || settings?.siteName || "A7SATTA").split("-")[0]
  const bannerTitle = settings?.siteTagline || "A7SATTA OFFICIAL"
  const marqueeText =
    settings?.marqueeText ||
    settings?.siteDescription ||
    "!! DISCLAIMER - This is a non-commercial website. View this site at your own risk. All information on this website is sponsored or archival reference only."

  const navLinks =
    settings?.navigationLinks && settings.navigationLinks.length > 0
      ? settings.navigationLinks.filter((l) => l.href !== "/blog")
      : DEFAULT_NAV

  return (
    <header className="w-full bg-black">
      <div className="ref-container px-3 sm:px-6">
        <nav
          aria-label="Primary Navigation"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-5 pt-4 pb-3"
        >
          {navLinks.map((btn, idx) => {
            const isActive =
              btn.href === "/" ? pathname === "/" : pathname?.startsWith(btn.href)
            const displayLabel =
              idx === 0 && btn.href === "/" ? `${logoText} 🏡` : btn.label

            return (
              <Link
                key={`${btn.label}-${idx}`}
                href={btn.href}
                className={`
                  ${isActive ? "bg-white text-black" : "bg-[#ffd800] text-black hover:bg-[#ffe14d]"}
                  font-bold text-xs sm:text-sm md:text-base
                  rounded-full px-4 sm:px-6 py-2 sm:py-2.5
                  shadow-[0_2px_0_0_#ffffff]
                  border border-black
                  text-center whitespace-nowrap transition-colors
                `}
              >
                {displayLabel}
              </Link>
            )
          })}
        </nav>

        {/* Marquee Strip */}
        <div className="w-full overflow-hidden py-1.5 pb-2.5 text-center">
          <div className="marquee-track text-white font-semibold text-xs sm:text-sm">
            {marqueeText}
          </div>
        </div>
      </div>

      {/* Brand Banner */}
      <div className="w-full bg-[#ffd800] flex items-center justify-center gap-3 py-4 sm:py-5 px-4">
        <span className="text-xl sm:text-2xl md:text-3xl font-extrabold text-black tracking-wide uppercase">
          {bannerTitle}
        </span>
      </div>
    </header>
  )
}
