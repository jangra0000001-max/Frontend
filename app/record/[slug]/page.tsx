import type { Metadata } from "next"
import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import RecordYearSelect from "@/components/portal/record-year-select"
import { getPublicSiteSettings, getServerGameHistory } from "@/lib/portal-data"
import { getISTParts, normalizeResultValue } from "@/lib/timezone"

export const dynamic = "force-dynamic"

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

interface RecordHistoryProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ year?: string }>
}

export async function generateMetadata({
  params,
  searchParams,
}: RecordHistoryProps): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const istNow = getISTParts(new Date())
  const selectedYear = Number(sp?.year) || istNow.year
  const settings = await getPublicSiteSettings()
  const titleName = String(slug || "")
    .replace(/-/g, " ")
    .toUpperCase()
  return {
    title: `${titleName} Record Chart ${selectedYear} | ${settings.siteName}`,
    description: `View daily published results and complete ${selectedYear} historical record chart for ${titleName} on ${settings.siteName}.`,
  }
}

export default async function RecordHistoryPage({ params, searchParams }: RecordHistoryProps) {
  const { slug } = await params
  const sp = await searchParams
  const istNow = getISTParts(new Date())
  const parsedYear = Number(sp?.year)
  const selectedYear =
    Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : istNow.year

  const [settings, recordData] = await Promise.all([
    getPublicSiteSettings(),
    getServerGameHistory(slug, selectedYear),
  ])

  const gameTitle = recordData?.game?.name || slug.replace(/-/g, " ").toUpperCase()
  const years: number[] = recordData?.availableYears?.length
    ? recordData.availableYears
    : [istNow.year, istNow.year - 1, istNow.year - 2]

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 py-6 px-2 sm:px-4">
        <div className="ref-container space-y-5">
          {/* Breadcrumb */}
          <div className="text-xs font-semibold text-gray-600 flex items-center gap-2">
            <Link href="/" className="hover:underline text-black">
              Home
            </Link>
            <span>/</span>
            <Link href="/yearchart" className="hover:underline text-black">
              Charts
            </Link>
            <span>/</span>
            <span className="text-black font-bold">{gameTitle}</span>
          </div>

          {/* Title & Latest Summary */}
          <div className="ref-gold-bar border border-[#333333] py-4 px-4">
            <h1 className="text-xl sm:text-2xl font-extrabold uppercase">
              {gameTitle} RECORD CHART {selectedYear}
            </h1>
            {recordData?.game?.scheduledTime && (
              <p className="text-xs font-bold mt-1">
                Scheduled Publication Time (IST): {recordData.game.scheduledTime}
              </p>
            )}
          </div>

          {/* Latest Today / Yesterday Summary */}
          {recordData?.latest && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
              <div className="border border-[#333333] bg-white p-4 text-center">
                <div className="text-xs font-bold uppercase text-gray-600">Previous Day</div>
                <div className="text-2xl font-extrabold text-black mt-1">
                  {normalizeResultValue(recordData.latest.yesterdayResult) || "--"}
                </div>
              </div>
              <div className="border border-[#333333] bg-[#ffd800] p-4 text-center">
                <div className="text-xs font-bold uppercase text-black">
                  Today ({recordData.latest.date})
                </div>
                <div className="text-2xl font-extrabold text-black mt-1">
                  {normalizeResultValue(recordData.latest.todayResult) || "WAIT"}
                </div>
              </div>
            </div>
          )}

          {/* Year Filter */}
          <RecordYearSelect slug={slug} selectedYear={selectedYear} years={years} />

          {/* Yearly Matrix */}
          {!recordData ? (
            <div className="border border-red-400 bg-red-50 text-red-700 py-6 px-4 text-center text-sm font-bold">
              Record history not found for {gameTitle}.
            </div>
          ) : (
            <div className="w-full overflow-x-auto border border-[#333333]">
              <table className="ref-table w-full bg-white text-center min-w-[780px]">
                <thead>
                  <tr className="bg-black text-white text-xs sm:text-sm font-bold">
                    <th className="py-2.5 px-2 sticky left-0 bg-black z-10 min-w-[60px]">
                      {selectedYear}
                    </th>
                    {MONTHS.map((m) => (
                      <th key={m} className="py-2.5 px-2 bg-[#ffd800] text-black min-w-[58px]">
                        {m}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(recordData?.chartData || []).map((row: string[], rIdx: number) => (
                    <tr
                      key={row[0] || rIdx}
                      className={rIdx % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}
                    >
                      <td className="py-2 px-2 font-bold text-[13px] bg-[#ffd800] text-black sticky left-0 z-10">
                        {row[0]}
                      </td>
                      {row.slice(1, 13).map((cell, cIdx) => {
                        const displayVal = normalizeResultValue(cell)
                        return (
                          <td key={cIdx} className="py-2 px-2 font-bold text-[13px] text-black">
                            {displayVal ?? "-"}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
