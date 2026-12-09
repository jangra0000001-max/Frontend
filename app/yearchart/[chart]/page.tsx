"use client"

import React, { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { normalizeResultValue } from "@/lib/timezone"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

function parseSlug(slug: string): [string, string] {
  const lastDashIndex = slug.lastIndexOf("-")
  if (lastDashIndex === -1) return [slug, String(new Date().getFullYear())]
  return [slug.substring(0, lastDashIndex), slug.substring(lastDashIndex + 1)]
}

export default function YearChartDetailPage() {
  const params = useParams()
  const slug = String(params?.chart || "")
  const [game, year] = parseSlug(slug)

  const [settings, setSettings] = useState<any>(null)
  const [chartData, setChartData] = useState<string[][]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchChartData = useCallback(async () => {
    if (!game || !year) return
    try {
      setLoading(true)
      setError(null)
      const [settingsRes, chartRes] = await Promise.all([
        fetch(apiUrl("/api/latest-settings")).then((r) => r.json()).catch(() => null),
        fetch(apiUrl(`/api/yearchart/${encodeURIComponent(game)}/${encodeURIComponent(year)}`)).then((r) =>
          r.json()
        ),
      ])

      if (settingsRes?.success) setSettings(settingsRes.data)
      if (chartRes?.success && Array.isArray(chartRes.data?.chartData)) {
        setChartData(chartRes.data.chartData)
      } else {
        setError(chartRes?.error || "Failed to load yearly chart")
      }
    } catch {
      setError("Network error while loading yearly chart")
    } finally {
      setLoading(false)
    }
  }, [game, year])

  useEffect(() => {
    fetchChartData()
  }, [fetchChartData])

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
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase">
              {displayName} YEARLY CHART {year}
            </h2>
          </div>

          {loading ? (
            <div className="border border-[#333333] py-12 text-center font-bold text-gray-700">
              Loading {displayName} {year} chart...
            </div>
          ) : error ? (
            <div className="border border-red-400 bg-red-50 text-red-700 py-8 px-4 text-center">
              <div className="font-bold mb-2">{error}</div>
              <button
                onClick={fetchChartData}
                className="bg-black text-[#ffd800] px-5 py-2 rounded font-bold text-sm"
              >
                Retry
              </button>
            </div>
          ) : (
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
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
