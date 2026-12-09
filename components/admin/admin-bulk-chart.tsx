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
      <div className="bg-white/80 backdrop-blur-xl border border-white/90 ring-1 ring-slate-900/5 rounded-3xl p-4 sm:p-5 shadow-[0_8px_30px_rgb(15,23,42,0.05)] flex flex-col lg:flex-row lg:items-end justify-between gap-3.5">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-600 shadow-inner shrink-0">
              <CalendarDays className="w-4 h-4" />
            </span>
            <span>Historical Chart Bulk Editor</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Tap any day box to enter/update a 2-digit number (leave blank to clear).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
          <select
            aria-label="Select Game"
            value={selectedGameId}
            onChange={(e) => setSelectedGameId(e.target.value)}
            className="w-full sm:w-auto border border-slate-200 rounded-full px-4 min-h-[40px] text-base sm:text-sm font-bold bg-white/90 text-slate-900 focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 sm:flex gap-2">
            <select
              aria-label="Select Month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full sm:w-auto border border-slate-200 rounded-full px-4 min-h-[40px] text-base sm:text-sm font-semibold bg-white/90 text-slate-800 focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>

            <input
              aria-label="Select Year"
              type="number"
              min={2015}
              max={2035}
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || 2026)}
              className="w-full sm:w-24 border border-slate-200 rounded-full px-3.5 min-h-[40px] text-base sm:text-sm font-semibold bg-white/90 text-center focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
            />
          </div>

          <button
            type="button"
            disabled={saving || loading}
            onClick={handleSave}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-[#ffe14d] to-[#ffd000] hover:brightness-95 text-slate-950 border border-amber-400/80 font-extrabold text-xs sm:text-sm px-5 min-h-[40px] rounded-full shadow-sm active:scale-95 transition-all disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Entire Month"}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white/80 backdrop-blur-xl border border-white/90 ring-1 ring-slate-900/5 rounded-3xl p-8 text-center text-slate-500 shadow-sm">
          Loading {MONTHS[month - 1]} {year} grid...
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-xl border border-white/90 ring-1 ring-slate-900/5 rounded-3xl p-3.5 sm:p-5 shadow-[0_8px_30px_rgb(15,23,42,0.05)]">
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-2.5">
            {days.map((d, idx) => {
              const hasValue = Boolean(d.result_number && d.result_number.trim())
              return (
                <div
                  key={d.result_date}
                  className={`border rounded-2xl p-2 flex flex-col items-center gap-1.5 transition-all ${
                    hasValue
                      ? "border-emerald-300/90 bg-emerald-50/55 shadow-sm"
                      : "border-slate-200/80 bg-slate-50/75"
                  }`}
                >
                  <span className="text-[11px] font-bold text-slate-500">Day {d.day}</span>
                  <input
                    aria-label={`Day ${d.day} number`}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    placeholder="--"
                    value={d.result_number}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 2)
                      setDays((prev) =>
                        prev.map((row, rIdx) =>
                          rIdx === idx ? { ...row, result_number: val } : row
                        )
                      )
                    }}
                    className="w-full h-11 text-center font-black text-lg tracking-wider border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 rounded-xl bg-white/95 focus:outline-none transition-all tabular-nums"
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
