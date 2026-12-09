"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import Header from "@/components/header"
import Footer from "@/components/footer"

interface ChartMatrix {
  game: string
  years: string[]
  slug: string
}

interface ChartDirectoryData {
  chartMatrix: ChartMatrix[]
  allGames: string[]
  allYears: string[]
  stats: {
    totalCharts: number
    totalGames: number
    totalYears: number
  }
}

export default function SattaChartPage() {
  const [data, setData] = useState<ChartDirectoryData | null>(null)
  const [settings, setSettings] = useState<any>(null)
  const [selectedYear, setSelectedYear] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchChartData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [settingsRes, chartsRes] = await Promise.all([
        fetch(apiUrl("/api/latest-settings")).then((r) => r.json()).catch(() => null),
        fetch(apiUrl("/api/yearcharts")).then((r) => r.json()),
      ])

      if (settingsRes?.success) setSettings(settingsRes.data)

      if (chartsRes?.success) {
        setData(chartsRes.data)
        const years = chartsRes.data?.allYears || []
        if (years.length > 0) {
          setSelectedYear((prev) => prev || years[0])
        }
      } else {
        setError(chartsRes?.error || "Failed to fetch chart directory")
      }
    } catch (err) {
      console.error("Error fetching chart data:", err)
      setError("Network error while loading yearly charts")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchChartData()
  }, [fetchChartData])

  const activeYear = selectedYear || data?.allYears?.[0] || String(new Date().getFullYear())

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#212529]">
      <Header settings={settings} />

      <main className="flex-1 pb-8 space-y-4">
        <div className="w-full bg-black text-white text-center py-3 px-4 text-xs sm:text-sm font-bold">
          A7satta provides all kind of satta king results everyday.
        </div>

        <div className="ref-container px-2 sm:px-4 space-y-4">
          <div className="ref-gold-bar border border-[#333333] py-4 px-4 text-xl sm:text-2xl uppercase">
            SATTA KING CHART {activeYear}
          </div>

          {data && data.allYears.length > 1 && (
            <div className="flex justify-center gap-2 flex-wrap">
              {data.allYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold border border-black ${
                    yr === activeYear ? "bg-black text-[#ffd800]" : "bg-[#ffd800] text-black"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="border border-[#333333] py-12 text-center font-bold text-gray-700">
              Loading Chart Archive...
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
          ) : !data || data.chartMatrix.length === 0 ? (
            <div className="border border-[#333333] py-12 text-center font-bold text-gray-600">
              No yearly charts have been archived yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {data.chartMatrix.map((gameData) => (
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
