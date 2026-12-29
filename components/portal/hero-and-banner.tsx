"use client"

import { memo, useEffect, useState } from "react"
import Link from "next/link"
import WaitingBadge from "@/components/waiting-badge"
import { formatISTDateTimeDisplay } from "@/lib/timezone"

export interface PortalGameItem {
  id: string
  name: string
  slug: string
  result_time: string
  time_display: string
  section_type: string
  display_order: number
  yesterday_result: string | null
  today_result: string | null
  hero_result?: string | null
  hero_is_holdover?: boolean
  is_waiting: boolean
}

interface HeroAndBannerProps {
  heroTagline: string
  heroFeatured: PortalGameItem[]
  specialBanner: PortalGameItem[]
  serverTimeISO?: string
}

function HeroAndBanner({
  heroTagline,
  heroFeatured,
  specialBanner,
  serverTimeISO,
}: HeroAndBannerProps) {
  const [clockText, setClockText] = useState<string>(() =>
    formatISTDateTimeDisplay(serverTimeISO ? new Date(serverTimeISO) : new Date())
  )

  useEffect(() => {
    const serverMs = serverTimeISO ? new Date(serverTimeISO).getTime() : NaN
    const offsetMs = Number.isNaN(serverMs) ? 0 : serverMs - Date.now()
    setClockText(formatISTDateTimeDisplay(new Date(Date.now() + offsetMs)))
    const timer = setInterval(() => {
      setClockText(formatISTDateTimeDisplay(new Date(Date.now() + offsetMs)))
    }, 1000)
    return () => clearInterval(timer)
  }, [serverTimeISO])

  return (
    <div className="w-full space-y-2.5">
      {/* Black Hero Section */}
      <section aria-label="Live Result Highlight" className="w-full bg-black text-white">
        <div className="ref-container px-4 py-6 sm:py-8 text-center space-y-3">
          <div className="text-[#ffd800] font-bold text-sm sm:text-base tracking-wide">
            {clockText}
          </div>

          {heroTagline && (
            <p className="text-white font-semibold text-sm sm:text-base max-w-4xl mx-auto leading-relaxed">
              {heroTagline}
            </p>
          )}

          {heroFeatured.length > 0 ? (
            <div
              className={`pt-2 grid gap-4 justify-items-center ${
                heroFeatured.length === 1
                  ? "grid-cols-1"
                  : heroFeatured.length === 2
                    ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {heroFeatured.map((g) => {
                const heroValue = g.hero_result !== undefined ? g.hero_result : g.today_result
                return (
                  <Link
                    key={g.id}
                    href={`/record/${g.slug}`}
                    className="flex flex-col items-center justify-center gap-1 hover:opacity-90 transition-opacity"
                  >
                    <div className="text-white font-extrabold text-xl sm:text-2xl uppercase tracking-wider">
                      {g.name}
                    </div>
                    {heroValue ? (
                      <div className="text-white font-black text-3xl sm:text-4xl tracking-wider">
                        {heroValue}
                      </div>
                    ) : (
                      <div className="py-1">
                        <WaitingBadge label="WAIT" size="md" />
                      </div>
                    )}
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="py-2 text-xs text-gray-400">No featured game configured</div>
          )}
        </div>
      </section>

      {/* Special Timed Banner(s) (e.g. DISAWER 5:15 AM) */}
      {specialBanner.map((g) => (
        <section
          key={g.id}
          aria-label={`${g.name} Special Result Banner`}
          className="w-full bg-[#ffd800] text-black py-3.5 px-4 text-center border-y border-black/10"
        >
          <div className="ref-container flex flex-col items-center justify-center gap-1">
            <Link
              href={`/record/${g.slug}`}
              className="font-extrabold text-lg sm:text-xl uppercase tracking-wide hover:underline"
            >
              {g.name}
            </Link>
            <div className="text-xs sm:text-sm font-bold text-black/80">{g.time_display}</div>
            <div className="flex items-center justify-center gap-2.5 text-lg sm:text-xl font-extrabold mt-0.5">
              <span>{g.yesterday_result ?? "--"}</span>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center bg-[#16a34a] text-white text-xs font-black px-1.5 py-0.5 rounded"
              >
                ➜
              </span>
              {g.today_result ? (
                <span>{g.today_result}</span>
              ) : (
                <WaitingBadge label="WAIT" size="sm" />
              )}
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

export default memo(HeroAndBanner)
