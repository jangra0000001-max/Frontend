"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import { getISTDateISO } from "@/lib/ist"

interface ChartGameColumn {
  id: string
  name: string
  slug: string
}

interface MonthlyRow {
  day: string
  dateLabel: string
  isoDate: string
  values: Record<string, string>
}

interface HistoricalChartsProps {
  games?: ChartGameColumn[]
  availableYears?: number[]
  defaultYear?: number
}

const MONTH_NAMES_EN = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]

function MonthlyMatrixGrid({
  games,
  rows,
  ariaLabel,
}: {
  games: ChartGameColumn[]
  rows: MonthlyRow[]
  ariaLabel: string
}) {
  if (games.length === 0) return null

  return (
    <div className="w-full overflow-x-auto border border-[#333333] bg-white">
      <table aria-label={ariaLabel} className="ref-table min-w-max text-center">
        <thead>
          <tr className="bg-black text-white">
            <th className="sticky left-0 z-10 bg-black border border-[#333333] px-3 py-2.5 text-xs font-extrabold uppercase min-w-[78px]">
              Date
            </th>
            {games.map((g) => (
              <th
                key={g.id}
                className="border border-[#333333] px-2.5 py-2.5 text-[11px] font-extrabold uppercase whitespace-nowrap min-w-[82px]"
              >
                <Link href={`/record/${g.slug}`} className="hover:text-[#ffd800]">
                  {g.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={games.length + 1} className="py-5 text-xs font-bold text-gray-500">
                No published records for this month yet.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.isoDate} className="hover:bg-amber-50/40">
                <td className="sticky left-0 z-10 bg-[#ffd800] text-black border border-[#333333] px-3 py-2 text-xs font-extrabold whitespace-nowrap">
                  {row.dateLabel}
                </td>
                {games.map((g) => {
                  const val = row.values[g.id] || "-"
                  return (
                    <td
                      key={g.id}
                      className="border border-[#333333] px-2.5 py-2 text-xs font-extrabold text-black bg-white"
                    >
                      {val}
                    </td>
                  )
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default function HistoricalCharts({
  games = [],
  availableYears = [],
  defaultYear,
}: HistoricalChartsProps) {
  const router = useRouter()
  const istToday = getISTDateISO(0)
  const currentYear = Number(istToday.slice(0, 4))
  const currentMonth = Number(istToday.slice(5, 7))

  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth)
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear || currentYear)
  const [selectedGameSlug, setSelectedGameSlug] = useState<string>("")
  const [table1Games, setTable1Games] = useState<ChartGameColumn[]>([])
  const [table2Games, setTable2Games] = useState<ChartGameColumn[]>([])
  const [rows, setRows] = useState<MonthlyRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const monthNameUpper = MONTH_NAMES_EN[selectedMonth - 1] || "MONTH"
  const yearOptions =
    availableYears.length > 0 ? availableYears : [currentYear, currentYear - 1]

  const fetchMonthData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        apiUrl(`/api/charts/monthly?month=${selectedMonth}&year=${selectedYear}`),
        { cache: "no-store" }
      )
      const json = await res.json()
      if (json.success && json.data) {
        setTable1Games(json.data.table1Games || [])
        setTable2Games(json.data.table2Games || [])
        setRows(json.data.rows || [])
      } else {
        setError(json.error || "Failed to load monthly chart")
      }
    } catch {
      setError("Network error loading monthly chart")
    } finally {
      setLoading(false)
    }
  }, [selectedMonth, selectedYear])

  useEffect(() => {
    fetchMonthData()
  }, [fetchMonthData])

  const handleCheck = () => {
    if (selectedGameSlug) {
      router.push(`/yearchart/${selectedGameSlug}-${selectedYear}`)
      return
    }
    fetchMonthData()
  }

  return (
    <section aria-label="Historical Result Charts" className="w-full px-2 sm:px-4 space-y-4">
      <div className="ref-container space-y-4">
        {/* Filter Heading */}
        <h2 className="ref-gold-bar border border-[#333333] py-3 px-4 text-base sm:text-xl uppercase tracking-wide">
          SATTA RECORD CHART {selectedYear}
        </h2>

        {/* Game / Month / Year Filter Row */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 py-1">
          <select
            aria-label="Select Game"
            value={selectedGameSlug}
            onChange={(e) => setSelectedGameSlug(e.target.value)}
            className="border border-gray-400 rounded px-3 py-2 text-xs sm:text-sm font-bold bg-white min-w-[160px]"
          >
            <option value="">All Games (Monthly Grid)</option>
            {games.map((g) => (
              <option key={g.id} value={g.slug}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Select Month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="border border-gray-400 rounded px-3 py-2 text-xs sm:text-sm font-bold bg-white min-w-[130px]"
          >
            {MONTH_NAMES_EN.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Select Year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="border border-gray-400 rounded px-3 py-2 text-xs sm:text-sm font-bold bg-white min-w-[100px]"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCheck}
            className="bg-[#ffd800] hover:bg-amber-400 text-black font-extrabold text-xs sm:text-sm px-5 py-2 rounded border border-black transition-colors"
          >
            Check
          </button>
        </div>

        {/* Monthly Grid Header */}
        <h3 className="ref-gold-bar border border-[#333333] py-3 px-4 text-base sm:text-xl uppercase tracking-wide">
          SATTA RESULT CHART {monthNameUpper} {selectedYear}
        </h3>

        {error && (
          <div className="border border-red-400 bg-red-50 text-red-700 text-xs font-bold p-3 text-center">
            {error}
          </div>
        )}

        {loading ? (
          <div className="border border-[#333333] bg-white py-8 text-center text-xs font-bold text-gray-600">
            Loading {monthNameUpper} {selectedYear} records...
          </div>
        ) : (
          <div className="space-y-4">
            <MonthlyMatrixGrid
              games={table1Games}
              rows={rows}
              ariaLabel="Primary Games Monthly Result Matrix"
            />
            <MonthlyMatrixGrid
              games={table2Games}
              rows={rows}
              ariaLabel="Secondary Games Monthly Result Matrix"
            />
          </div>
        )}
      </div>
    </section>
  )
}
