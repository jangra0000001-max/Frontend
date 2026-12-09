import type { Metadata } from "next"
import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { getISTDateISO } from "@/lib/ist"
import { getPublicSiteSettings, getServerYearChartDetail } from "@/lib/portal-data"
import { normalizeResultValue } from "@/lib/timezone"

export const dynamic = "force-dynamic"

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

function parseSlug(slug: string): [string, string] {
  const lastDashIndex = slug.lastIndexOf("-")
  if (lastDashIndex === -1) return [slug, getISTDateISO(0).slice(0, 4)]
  return [slug.substring(0, lastDashIndex), slug.substring(lastDashIndex + 1)]
}

interface YearChartDetailProps {
  params: Promise<{ chart: string }>
}

export async function generateMetadata({ params }: YearChartDetailProps): Promise<Metadata> {
  const { chart } = await params
  const [game, year] = parseSlug(String(chart || ""))
  const settings = await getPublicSiteSettings()
  const displayName = game.replace(/-/g, " ").toUpperCase()
  return {
    title: `${displayName} Yearly Chart ${year} | ${settings.siteName}`,
    description: `Complete ${year} monthly and daily historical record chart for ${displayName} on ${settings.siteName}.`,
  }
}

export default async function YearChartDetailPage({ params }: YearChartDetailProps) {
  const { chart } = await params
  const [game, year] = parseSlug(String(chart || ""))
  const [settings, chartRes] = await Promise.all([
    getPublicSiteSettings(),
    getServerYearChartDetail(game, year),
  ])

  const chartData: string[][] = Array.isArray(chartRes?.chartData) ? chartRes.chartData : []
  const displayName = game.replace(/-/g, " ").toUpperCase()

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 py-6 px-2 sm:px-4">
        <div className="ref-container space-y-5">
          <div className="text-xs font-semibold text-gray-600 flex items-center gap-2">
            <Link href="/" className="hover:underline text-black">
              Home
            </Link>
            <span>/</span>
            <Link href="/yearchart" className="hover:underline text-black">
              Charts
            </Link>
            <span>/</span>
            <span className="text-black font-bold">
              {displayName} {year}
            </span>
          </div>

          <div className="ref-gold-bar border border-[#333333] py-4 px-4">
            <h1 className="text-xl sm:text-2xl font-extrabold uppercase">
              {displayName} YEARLY CHART {year}
            </h1>
          </div>

          <div className="w-full overflow-x-auto border border-gray-200 bg-white">
            <table className="w-full bg-white text-center min-w-[900px] border-collapse">
              <thead>
                <tr className="bg-white text-black font-extrabold text-xs sm:text-sm border-b border-gray-200">
                  <th className="py-3 px-2 sticky left-0 bg-white z-10 min-w-[60px]">{year}</th>
                  {MONTHS.map((m) => (
                    <th key={m} className="py-3 px-2 whitespace-nowrap uppercase">
                      {m.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chartData.map((row, idx) => (
                  <tr key={row[0] || idx} className="border-b border-gray-100 hover:bg-amber-50/30">
                    <td className="py-2.5 px-2 font-bold text-[13px] text-[#1d4ed8] bg-white sticky left-0 z-10">
                      {Number(row[0]) || idx + 1}
                    </td>
                    {row.slice(1, 13).map((cell, cIdx) => {
                      const normalized = normalizeResultValue(cell)
                      return (
                        <td
                          key={cIdx}
                          className={`py-2.5 px-2 font-bold text-[13px] ${
                            normalized ? "text-[#1d4ed8]" : "text-gray-800"
                          }`}
                        >
                          {normalized ?? "-"}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
