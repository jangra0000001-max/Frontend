import type { Metadata } from "next"
import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { getISTDateISO } from "@/lib/ist"
import { getPublicSiteSettings, getServerYearChartsDirectory } from "@/lib/portal-data"

export const dynamic = "force-dynamic"

interface YearChartIndexProps {
  searchParams: Promise<{ year?: string }>
}

export async function generateMetadata({ searchParams }: YearChartIndexProps): Promise<Metadata> {
  const sp = await searchParams
  const settings = await getPublicSiteSettings()
  const year = sp?.year || getISTDateISO(0).slice(0, 4)
  return {
    title: `Satta King Yearly Record Charts ${year} | ${settings.siteName}`,
    description: `Browse complete ${year} yearly historical record charts for all locations on ${settings.siteName}.`,
  }
}

export default async function SattaChartPage({ searchParams }: YearChartIndexProps) {
  const sp = await searchParams
  const [settings, data] = await Promise.all([
    getPublicSiteSettings(),
    getServerYearChartsDirectory(),
  ])

  const allYears: string[] = data?.allYears || []
  const fallbackYear = allYears[0] || getISTDateISO(0).slice(0, 4)
  const activeYear = sp?.year && /^\d{4}$/.test(sp.year) ? sp.year : fallbackYear
  const chartMatrix: Array<{ game: string; slug: string; years: string[] }> =
    data?.chartMatrix || []

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 pb-8 space-y-4">
        <div className="w-full bg-black text-white text-center py-3 px-4 text-xs sm:text-sm font-bold">
          {settings.siteName} provides all kind of satta king results everyday.
        </div>

        <div className="ref-container px-2 sm:px-4 space-y-4">
          <h1 className="ref-gold-bar border border-[#333333] py-4 px-4 text-xl sm:text-2xl uppercase">
            SATTA KING CHART {activeYear}
          </h1>

          {allYears.length > 1 && (
            <div className="flex justify-center gap-2 flex-wrap">
              {allYears.map((yr) => (
                <Link
                  key={yr}
                  href={`/yearchart?year=${yr}`}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold border border-black ${
                    yr === activeYear ? "bg-black text-[#ffd800]" : "bg-[#ffd800] text-black"
                  }`}
                >
                  {yr}
                </Link>
              ))}
            </div>
          )}

          {chartMatrix.length === 0 ? (
            <div className="border border-[#333333] py-12 text-center font-bold text-gray-600">
              No yearly charts have been archived yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {chartMatrix.map((gameData) => (
                <Link
                  key={gameData.slug}
                  href={`/yearchart/${gameData.slug}-${activeYear}`}
                  className="bg-[#ffd800] hover:bg-[#ffe14d] text-black font-bold text-xs sm:text-sm py-3 px-4 rounded border border-amber-500 text-center uppercase tracking-wide shadow-sm transition-colors"
                >
                  {gameData.game.replace(/-/g, " ")} SATTA KING CHART {activeYear}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
