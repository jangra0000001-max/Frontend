"use client"

import React, { useState, useEffect, useCallback } from "react"
import { useParams, useSearchParams } from "next/navigation"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { getISTParts, normalizeResultValue } from "@/lib/timezone"

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
]

export default function RecordHistoryPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = String(params?.slug || "")
  const istNow = getISTParts(new Date())
  const initialYear = Number(searchParams.get("year")) || istNow.year

  const [selectedYear, setSelectedYear] = useState<number>(initialYear)
  const [settings, setSettings] = useState<any>(null)
  const [recordData, setRecordData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHistory = useCallback(async () => {
    if (!slug) return
    try {
      setLoading(true)
      setError(null)
      const [settingsRes, historyRes] = await Promise.all([
        fetch(apiUrl("/api/latest-settings")).then((r) => r.json()).catch(() => null),
        fetch(apiUrl(`/api/game-history/${encodeURIComponent(slug)}?year=${selectedYear}`)).then((r) =>
          r.json()
        ),
      ])
      if (settingsRes?.success) setSettings(settingsRes.data)
      if (historyRes?.success) {
        setRecordData(historyRes.data)
      } else {
        setError(historyRes?.error || "Failed to load historical records")
      }
    } catch {
      setError("Network error while loading record history")
    } finally {
      setLoading(false)
    }
  }, [slug, selectedYear])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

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
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase">
              {gameTitle} RECORD CHART {selectedYear}
            </h2>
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
          <div className="flex justify-center items-center gap-3">
            <label htmlFor="year-select" className="text-sm font-bold text-black">
              Select Year:
            </label>
            <select
              id="year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-[42px] px-4 border border-[#ffd800] rounded bg-white text-black font-bold text-sm"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Yearly Matrix */}
          {loading ? (
            <div className="border border-[#333333] py-12 text-center font-bold text-gray-700">
              Loading {gameTitle} ({selectedYear}) history...
            </div>
          ) : error ? (
            <div className="border border-red-400 bg-red-50 text-red-700 py-6 px-4 text-center text-sm">
              {error}{" "}
              <button onClick={fetchHistory} className="underline font-bold ml-2">
                Retry
              </button>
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
                    <tr key={row[0] || rIdx} className={rIdx % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}>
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
