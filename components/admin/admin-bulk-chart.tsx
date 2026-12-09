"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { GameRow } from "@/lib/types"
import { getISTDateISO } from "@/lib/ist"
import { CalendarDays, Save } from "lucide-react"

interface BulkDayRow {
  day: string
  result_date: string
  result_number: string
  status: string
}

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

export default function AdminBulkChart() {
  const istToday = getISTDateISO(0)
  const [games, setGames] = useState<GameRow[]>([])
  const [selectedGameId, setSelectedGameId] = useState<string>("")
  const [month, setMonth] = useState<number>(() => Number(istToday.slice(5, 7)))
  const [year, setYear] = useState<number>(() => Number(istToday.slice(0, 4)))
  const [days, setDays] = useState<BulkDayRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    ;(async () => {
      const res = await adminFetch("/api/admin/games")
      const json = await res.json()
      if (json.success && Array.isArray(json.data)) {
        setGames(json.data)
        if (json.data.length > 0) setSelectedGameId(json.data[0].id)
      }
      setLoading(false)
    })()
  }, [])

  const loadMonthGrid = useCallback(async () => {
    if (!selectedGameId) return
    setLoading(true)
    try {
      const res = await adminFetch(
        `/api/admin/bulk-chart?game_id=${encodeURIComponent(selectedGameId)}&month=${month}&year=${year}`
      )
      const json = await res.json()
      if (json.success) {
        setDays(json.data?.days || [])
      } else {
        toast.error(json.error || "Failed to load month grid")
      }
    } finally {
      setLoading(false)
    }
  }, [selectedGameId, month, year])

  useEffect(() => {
    loadMonthGrid()
  }, [loadMonthGrid])

  const handleSave = async () => {
    if (!selectedGameId) return
    setSaving(true)
    try {
      const res = await adminFetch("/api/admin/bulk-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game_id: selectedGameId,
          entries: days.map((d) => ({
            result_date: d.result_date,
            result_number: d.result_number,
          })),
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to save monthly grid")
        return
      }
      toast.success(json.message || "Monthly historical chart updated")
      await loadMonthGrid()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-amber-500" />
            Historical Chart Bulk Editor
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Edit any month & year matrix. Leave blank to clear a day&apos;s result.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedGameId}
            onChange={(e) => setSelectedGameId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-bold bg-white"
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold bg-white"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={2015}
            max={2035}
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || 2026)}
            className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold"
          />

          <button
            type="button"
            disabled={saving || loading}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 bg-[#ffd800] hover:bg-amber-400 text-black border border-black font-extrabold text-xs px-4 py-2 rounded-lg"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Entire Month"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border rounded-xl p-8 text-center text-gray-500">
          Loading {MONTHS[month - 1]} {year} grid...
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {days.map((d, idx) => (
              <div
                key={d.result_date}
                className="border border-gray-300 rounded-lg p-2.5 bg-gray-50 flex flex-col items-center gap-1"
              >
                <span className="text-[11px] font-extrabold text-gray-600">
                  Day {d.day} ({d.result_date.slice(5)})
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="--"
                  value={d.result_number}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "").slice(0, 2)
                    setDays((prev) =>
                      prev.map((row, rIdx) => (rIdx === idx ? { ...row, result_number: val } : row))
                    )
                  }}
                  className="w-16 text-center font-extrabold text-base border-2 border-gray-300 focus:border-black rounded py-1 bg-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
