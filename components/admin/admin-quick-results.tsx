"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { getISTDateISO } from "@/lib/ist"
import { Calendar, Check, Clock, RefreshCw, Zap } from "lucide-react"

interface QuickGameRow {
  game_id: string
  name: string
  slug: string
  result_time: string
  time_display: string
  section_type: string
  yesterday_number: string | null
  today_id: string | null
  today_number: string
  status: string
  publish_at: string
}

type PublishMode = "immediate" | "scheduled"

function StatusPill({ game }: { game: QuickGameRow }) {
  const isScheduledFuture =
    game.status === "published" && new Date(game.publish_at).getTime() > Date.now()
  if (!game.today_number) {
    return (
      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600">
        Waiting
      </span>
    )
  }
  if (isScheduledFuture) {
    return (
      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
        Scheduled ({game.time_display})
      </span>
    )
  }
  return (
    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-green-800 border border-green-300">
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
      toast.success(json.message || `${game.name} updated`)
      await loadConsole(selectedDate)
    } catch {
      toast.error("Failed to save result")
    } finally {
      setSavingId(null)
    }
  }

  const filtered = games.filter(
    (g) =>
      !search.trim() ||
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.section_type.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      {/* Header & Controls — stacks cleanly on 320px–425px */}
      <div className="bg-white border border-gray-200 rounded-xl p-3.5 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500 shrink-0" />
            <span>Quick Daily Result Entry</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            IST Date: <span className="font-bold text-gray-800">{selectedDate}</span>
            {yesterdayDate && (
              <span>
                {" "}
                • Prev: <span className="font-semibold">{yesterdayDate}</span>
              </span>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 rounded-lg px-3 min-h-[42px]">
            <Calendar className="w-4 h-4 text-gray-600 shrink-0" />
            <input
              aria-label="Result Date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-base sm:text-sm font-semibold text-gray-800 focus:outline-none w-full"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              aria-label="Filter Games"
              type="text"
              placeholder="Search game..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 min-h-[42px] text-base sm:text-sm flex-1 sm:w-44 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="button"
              onClick={() => loadConsole(selectedDate)}
              className="inline-flex items-center justify-center gap-1.5 bg-black text-[#ffd800] font-bold text-xs px-3.5 min-h-[42px] rounded-lg hover:bg-gray-800 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile View (Touch Cards — zero horizontal scrolling!) */}
      <div className="md:hidden space-y-2.5">
        {loading ? (
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-sm text-gray-500">
            Loading games for {selectedDate}...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-sm text-gray-500">
            No active games found.
          </div>
        ) : (
          filtered.map((g) => {
            const mode = modes[g.game_id] || "immediate"
            return (
              <div
                key={g.game_id}
                className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm text-gray-900 truncate">{g.name}</div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 mt-0.5">
                      <span className="inline-flex items-center gap-1 text-gray-700">
                        <Clock className="w-3 h-3 text-amber-600" />
                        {g.time_display}
                      </span>
                      <span>• {g.section_type.replaceAll("_", " ")}</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusPill game={g} />
                  </div>
                </div>

                <div className="grid grid-cols-[74px_1fr] gap-2.5 items-center bg-gray-50 rounded-lg p-2.5 border border-gray-200">
                  <div className="text-center">
                    <div className="text-[10px] font-bold uppercase text-gray-500">Yesterday</div>
                    <div className="mt-1 py-1.5 rounded bg-white border border-gray-300 font-black text-base text-gray-800">
                      {g.yesterday_number ?? "--"}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="text-[10px] font-bold uppercase text-gray-600 mb-1">
                        Today (00–99)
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
                        className="w-full h-11 text-center font-black text-xl border-2 border-gray-400 focus:border-black rounded-lg bg-yellow-50"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={savingId === g.game_id}
                      onClick={() => handleSave(g)}
                      className="self-end h-11 px-4 inline-flex items-center justify-center gap-1 bg-[#ffd800] hover:bg-amber-400 active:scale-95 text-black font-extrabold text-xs rounded-lg border border-black shadow-sm disabled:opacity-60 shrink-0"
                    >
                      <Check className="w-4 h-4" />
                      <span>{savingId === g.game_id ? "..." : "Save"}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 rounded-lg border border-gray-300 overflow-hidden text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setModes((prev) => ({ ...prev, [g.game_id]: "immediate" }))}
                    className={`py-2 text-center ${
                      mode === "immediate"
                        ? "bg-green-600 text-white"
                        : "bg-white text-gray-700"
                    }`}
                  >
                    Publish Immediately
                  </button>
                  <button
                    type="button"
                    onClick={() => setModes((prev) => ({ ...prev, [g.game_id]: "scheduled" }))}
                    className={`py-2 text-center ${
                      mode === "scheduled"
                        ? "bg-amber-500 text-black"
                        : "bg-white text-gray-700"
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

      {/* Desktop View (Table for md+ viewports) */}
      <div className="hidden md:block bg-white border border-gray-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-900 text-[#ffd800] text-xs uppercase tracking-wider">
              <th className="py-3 px-4">Game & Section</th>
              <th className="py-3 px-3">Time (IST)</th>
              <th className="py-3 px-3 text-center">Yesterday</th>
              <th className="py-3 px-3 text-center">2-Digit Result</th>
              <th className="py-3 px-3">Publish Mode</th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  Loading games for {selectedDate}...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  No active games found. Add games in the Games & Banners tab.
                </td>
              </tr>
            ) : (
              filtered.map((g) => {
                const mode = modes[g.game_id] || "immediate"
                return (
                  <tr key={g.game_id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-gray-900">{g.name}</div>
                      <div className="text-[11px] uppercase font-semibold text-gray-500">
                        {g.section_type.replaceAll("_", " ")}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {g.time_display}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-block px-2.5 py-1 rounded bg-gray-100 font-extrabold text-gray-800">
                        {g.yesterday_number ?? "--"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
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
                        className="w-16 text-center font-extrabold text-base border-2 border-gray-300 focus:border-black rounded-lg py-1.5 bg-yellow-50/50"
                      />
                    </td>
                    <td className="py-3 px-3">
                      <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden text-xs font-bold">
                        <button
                          type="button"
                          onClick={() =>
                            setModes((prev) => ({ ...prev, [g.game_id]: "immediate" }))
                          }
                          className={`px-2.5 py-1.5 ${
                            mode === "immediate"
                              ? "bg-green-600 text-white"
                              : "bg-white text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          Publish Now
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setModes((prev) => ({ ...prev, [g.game_id]: "scheduled" }))
                          }
                          className={`px-2.5 py-1.5 ${
                            mode === "scheduled"
                              ? "bg-amber-500 text-black"
                              : "bg-white text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          At {g.time_display}
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <StatusPill game={g} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={savingId === g.game_id}
                        onClick={() => handleSave(g)}
                        className="inline-flex items-center gap-1.5 bg-[#ffd800] hover:bg-amber-400 text-black font-extrabold text-xs px-3.5 py-2 rounded-lg border border-black shadow-sm disabled:opacity-60"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {savingId === g.game_id ? "Saving..." : "Save"}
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
