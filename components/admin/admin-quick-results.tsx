"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { getISTDateISO } from "@/lib/ist"
import { Check, Clock, EyeOff, RefreshCw, Search, X, Zap } from "lucide-react"

interface QuickGameRow {
  game_id: string
  name: string
  slug: string
  result_time: string
  time_display: string
  section_type: string
  show_in_hero?: boolean
  show_in_banner?: boolean
  table_section?: string
  is_active?: boolean
  yesterday_number: string | null
  today_id: string | null
  today_number: string
  status: string
  publish_at: string
}

type PublishMode = "immediate" | "scheduled"
type StatusFilter = "all" | "waiting" | "live" | "scheduled" | "draft"

function getRowState(g: QuickGameRow): "waiting" | "live" | "scheduled" {
  if (!g.today_number) return "waiting"
  if (g.status === "published" && new Date(g.publish_at).getTime() > Date.now()) {
    return "scheduled"
  }
  return "live"
}

function PlacementTags({ game }: { game: QuickGameRow }) {
  const tags: { label: string; cls: string }[] = []
  if (game.is_active === false) {
    tags.push({ label: "DRAFT", cls: "bg-slate-200 text-slate-700" })
  }
  if (game.show_in_hero) {
    tags.push({ label: "HERO", cls: "bg-slate-900 text-[#ffd800]" })
  }
  if (game.show_in_banner) {
    tags.push({ label: "BANNER", cls: "bg-[#ffd800] text-black" })
  }
  if (game.table_section === "main_table_1") {
    tags.push({ label: "TABLE 1", cls: "bg-slate-100 text-slate-700" })
  } else if (game.table_section === "main_table_2") {
    tags.push({ label: "TABLE 2", cls: "bg-slate-100 text-slate-700" })
  } else if (!game.show_in_hero && !game.show_in_banner) {
    tags.push({
      label: game.section_type.replaceAll("_", " ").toUpperCase(),
      cls: "bg-slate-100 text-slate-600",
    })
  }
  return (
    <div className="flex flex-wrap items-center gap-1">
      {tags.map((t) => (
        <span key={t.label} className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${t.cls}`}>
          {t.label}
        </span>
      ))}
    </div>
  )
}

function StatusPill({ game }: { game: QuickGameRow }) {
  const state = getRowState(game)
  if (state === "waiting") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
        Waiting
      </span>
    )
  }
  if (state === "scheduled") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Sched ({game.today_number})
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Live ({game.today_number})
    </span>
  )
}

export default function AdminQuickResults() {
  const [selectedDate, setSelectedDate] = useState<string>(() => getISTDateISO(0))
  const [yesterdayDate, setYesterdayDate] = useState<string>("")
  const [games, setGames] = useState<QuickGameRow[]>([])
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [modes, setModes] = useState<Record<string, PublishMode>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  const loadConsole = useCallback(async (dateISO: string) => {
    setLoading(true)
    try {
      const res = await adminFetch(`/api/admin/quick-results?date=${encodeURIComponent(dateISO)}`)
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to load console")
        return
      }
      const list: QuickGameRow[] = json.data?.games || []
      setGames(list)
      setYesterdayDate(json.data?.yesterdayDate || "")
      const nextInputs: Record<string, string> = {}
      const nextModes: Record<string, PublishMode> = {}
      for (const g of list) {
        nextInputs[g.game_id] = g.today_number || ""
        nextModes[g.game_id] = "immediate"
      }
      setInputs(nextInputs)
      setModes(nextModes)
    } catch {
      toast.error("Network error while loading live console")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadConsole(selectedDate)
  }, [selectedDate, loadConsole])

  const handleSave = async (game: QuickGameRow) => {
    const val = (inputs[game.game_id] || "").trim()
    if (!/^\d{1,2}$/.test(val)) {
      toast.error(`Enter a valid 2-digit number (00–99) for ${game.name}`)
      return
    }
    const mode = modes[game.game_id] || "immediate"
    setSavingId(game.game_id)
    try {
      const res = await adminFetch("/api/admin/quick-results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game_id: game.game_id,
          result_date: selectedDate,
          result_number: val.padStart(2, "0"),
          mode,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || `Failed to save ${game.name}`)
        return
      }
      toast.success(json.message || `${game.name} updated across all sections`)
      await loadConsole(selectedDate)
    } catch {
      toast.error("Failed to save result")
    } finally {
      setSavingId(null)
    }
  }

  const counts = games.reduce(
    (acc, g) => {
      acc[getRowState(g)] += 1
      if (g.is_active === false) acc.draft += 1
      return acc
    },
    { waiting: 0, live: 0, scheduled: 0, draft: 0 }
  )

  const filtered = games.filter((g) => {
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q || g.name.toLowerCase().includes(q) || g.slug.toLowerCase().includes(q)
    if (!matchesSearch) return false
    if (statusFilter === "draft") return g.is_active === false
    if (statusFilter === "all") return true
    return getRowState(g) === statusFilter
  })

  return (
    <div className="space-y-2.5 sm:space-y-4">
      <div className="bg-white border border-slate-200/90 rounded-xl p-3 sm:p-4 shadow-xs space-y-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </span>
              <span>Quick Daily Result Entry</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Publish once per unique location — automatically updates Hero, Banner & Tables.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-1.5">
            <input
              aria-label="Result Date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 h-9 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-slate-900"
            />
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  aria-label="Filter Games"
                  type="text"
                  placeholder="Search location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-7 h-9 text-xs sm:text-sm focus:outline-none focus:border-slate-900 focus:bg-white"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => loadConsole(selectedDate)}
                className="inline-flex items-center justify-center gap-1 bg-[#0b0d12] text-[#ffd800] font-bold text-[11px] px-3 h-9 rounded-lg hover:bg-slate-800 shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reload</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pt-2 border-t border-slate-100">
          {[
            { id: "all", label: `All (${games.length})` },
            { id: "waiting", label: `Wait (${counts.waiting})` },
            { id: "live", label: `Live (${counts.live})` },
            { id: "scheduled", label: `Sched (${counts.scheduled})` },
            ...(counts.draft > 0 ? [{ id: "draft", label: `Draft (${counts.draft})` }] : []),
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id as StatusFilter)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors ${
                statusFilter === chip.id
                  ? "bg-slate-900 text-[#ffd800]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Mobile Cards */}
      <div className="md:hidden space-y-2">
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
            Loading locations for {selectedDate}...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
            No matching locations found.
          </div>
        ) : (
          filtered.map((g) => {
            const state = getRowState(g)
            const mode = modes[g.game_id] || "immediate"
            const accent =
              state === "live"
                ? "border-l-emerald-500"
                : state === "scheduled"
                ? "border-l-amber-400"
                : "border-l-slate-300"

            return (
              <div
                key={g.game_id}
                className={`bg-white border border-slate-200/90 border-l-[3px] ${accent} rounded-xl p-2.5 shadow-2xs space-y-2 ${
                  g.is_active === false ? "opacity-80" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-[13px] text-slate-900 truncate leading-tight">
                        {g.name}
                      </span>
                      {g.is_active === false && (
                        <EyeOff className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-0.5 text-slate-700">
                        <Clock className="w-2.5 h-2.5 text-amber-500" />
                        {g.time_display}
                      </span>
                      <PlacementTags game={g} />
                    </div>
                  </div>
                  <StatusPill game={g} />
                </div>

                <div className="grid grid-cols-[54px_1fr_auto] gap-2 items-end bg-slate-50 rounded-lg p-2 border border-slate-200/80">
                  <div className="text-center">
                    <div className="text-[9px] font-bold uppercase text-slate-500 mb-0.5">Prev</div>
                    <div className="h-9 flex items-center justify-center rounded-lg bg-white border border-slate-200 font-bold text-sm text-slate-700">
                      {g.yesterday_number ?? "--"}
                    </div>
                  </div>

                  <div>
                    <div className="text-[9px] font-bold uppercase text-slate-500 mb-0.5">
                      Today ({yesterdayDate ? `after ${yesterdayDate.slice(5)}` : "00–99"})
                    </div>
                    <input
                      aria-label={`Result number for ${g.name}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      placeholder="00"
                      value={inputs[g.game_id] ?? ""}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 2)
                        setInputs((prev) => ({ ...prev, [g.game_id]: digits }))
                      }}
                      className="w-full h-9 text-center font-extrabold text-base tracking-wider border border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-amber-300/60 rounded-lg bg-white text-slate-900 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingId === g.game_id}
                    onClick={() => handleSave(g)}
                    className="h-9 px-3 inline-flex items-center justify-center gap-1 bg-[#ffd800] hover:bg-amber-400 active:scale-95 text-black font-extrabold text-[11px] rounded-lg border border-amber-500 disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{savingId === g.game_id ? "..." : "Save"}</span>
                  </button>
                </div>

                <div className="bg-slate-100 p-0.5 rounded-lg grid grid-cols-2 gap-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setModes((prev) => ({ ...prev, [g.game_id]: "immediate" }))}
                    className={`py-1.5 rounded-md text-center transition-all ${
                      mode === "immediate"
                        ? "bg-emerald-600 text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Publish Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setModes((prev) => ({ ...prev, [g.game_id]: "scheduled" }))}
                    className={`py-1.5 rounded-md text-center transition-all ${
                      mode === "scheduled"
                        ? "bg-amber-400 text-black shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    At {g.time_display}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white border border-slate-200/90 rounded-xl shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0b0d12] text-[#ffd800] text-[11px] uppercase tracking-wider">
              <th className="py-2.5 px-3.5">Location & Placements</th>
              <th className="py-2.5 px-3">Time (IST)</th>
              <th className="py-2.5 px-3 text-center">Yesterday</th>
              <th className="py-2.5 px-3 text-center">2-Digit Result</th>
              <th className="py-2.5 px-3">Publish Mode</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 text-xs sm:text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  Loading locations for {selectedDate}...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No matching locations found.
                </td>
              </tr>
            ) : (
              filtered.map((g) => {
                const mode = modes[g.game_id] || "immediate"
                return (
                  <tr
                    key={g.game_id}
                    className={`hover:bg-slate-50/90 transition-colors ${
                      g.is_active === false ? "bg-slate-50/60" : ""
                    }`}
                  >
                    <td className="py-2.5 px-3.5 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 text-sm">{g.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">/{g.slug}</span>
                      </div>
                      <PlacementTags game={g} />
                    </td>
                    <td className="py-2.5 px-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-500" />
                        {g.time_display}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 font-bold text-xs text-slate-700">
                        {g.yesterday_number ?? "--"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <input
                        aria-label={`Desktop result number for ${g.name}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={2}
                        placeholder="00"
                        value={inputs[g.game_id] ?? ""}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 2)
                          setInputs((prev) => ({ ...prev, [g.game_id]: digits }))
                        }}
                        className="w-14 h-8 text-center font-extrabold text-sm border border-slate-300 focus:border-slate-900 rounded-lg bg-white"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() =>
                            setModes((prev) => ({ ...prev, [g.game_id]: "immediate" }))
                          }
                          className={`px-2 py-1 rounded-md ${
                            mode === "immediate"
                              ? "bg-emerald-600 text-white shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Publish Now
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setModes((prev) => ({ ...prev, [g.game_id]: "scheduled" }))
                          }
                          className={`px-2 py-1 rounded-md ${
                            mode === "scheduled"
                              ? "bg-amber-400 text-black shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          At {g.time_display}
                        </button>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <StatusPill game={g} />
                    </td>
                    <td className="py-2.5 px-3.5 text-right">
                      <button
                        type="button"
                        disabled={savingId === g.game_id}
                        onClick={() => handleSave(g)}
                        className="inline-flex items-center gap-1 bg-[#ffd800] hover:bg-amber-400 text-black font-extrabold text-[11px] px-3 py-1.5 rounded-lg border border-amber-500 shadow-2xs disabled:opacity-60"
                      >
                        <Check className="w-3 h-3" />
                        {savingId === g.game_id ? "..." : "Save"}
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
