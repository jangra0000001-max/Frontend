"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { GameRow, GameSectionType } from "@/lib/types"
import { formatTime12h } from "@/lib/ist"
import { ArrowDown, ArrowUp, GripVertical, Plus, Save, Trash2 } from "lucide-react"

const SECTION_LABELS: Record<GameSectionType, string> = {
  hero_featured: "Hero Featured (Black Box — 1 or Multiple)",
  special_banner: "Special Timed Banner (Yellow — e.g. DISAWER)",
  main_table_1: "Primary Table 1 (Top Table)",
  main_table_2: "Secondary Table 2 (Lower Table)",
}

export default function AdminGamesManager() {
  const [games, setGames] = useState<GameRow[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: "",
    slug: "",
    result_time: "18:00",
    section_type: "main_table_1" as GameSectionType,
    display_order: 10,
    is_active: true,
  })

  const loadGames = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminFetch("/api/admin/games")
      const json = await res.json()
      if (json.success) {
        setGames(json.data || [])
      } else {
        toast.error(json.error || "Failed to load games")
      }
    } catch {
      toast.error("Failed to fetch games")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGames()
  }, [loadGames])

  const resetForm = () => {
    setEditingId(null)
    setForm({
      name: "",
      slug: "",
      result_time: "18:00",
      section_type: "main_table_1",
      display_order: games.length + 1,
      is_active: true,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = editingId ? { id: editingId, ...form } : form
    const method = editingId ? "PUT" : "POST"
    try {
      const res = await adminFetch("/api/admin/games", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to save game")
        return
      }
      toast.success(json.message || "Game saved")
      resetForm()
      await loadGames()
    } catch {
      toast.error("Failed to save game")
    }
  }

  const handleDelete = async (g: GameRow) => {
    if (!confirm(`Delete ${g.name} and all its results?`)) return
    const res = await adminFetch(`/api/admin/games?id=${encodeURIComponent(g.id)}`, {
      method: "DELETE",
    })
    const json = await res.json()
    if (json.success) {
      toast.success(`${g.name} deleted`)
      await loadGames()
    } else {
      toast.error(json.error || "Delete failed")
    }
  }

  const persistOrder = async (reordered: GameRow[]) => {
    setGames(reordered)
    const items = reordered.map((g, idx) => ({ id: g.id, display_order: idx + 1 }))
    const res = await adminFetch("/api/admin/games", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    })
    const json = await res.json()
    if (json.success) {
      toast.success("Display order saved")
    } else {
      toast.error(json.error || "Reorder failed")
      await loadGames()
    }
  }

  const moveSectionItem = async (section: GameSectionType, index: number, dir: -1 | 1) => {
    const sectionItems = games.filter((g) => g.section_type === section)
    const targetIdx = index + dir
    if (targetIdx < 0 || targetIdx >= sectionItems.length) return
    const nextSection = [...sectionItems]
    const [moved] = nextSection.splice(index, 1)
    nextSection.splice(targetIdx, 0, moved)

    const merged = games.map((g) => {
      if (g.section_type !== section) return g
      const pos = nextSection.findIndex((x) => x.id === g.id)
      return { ...g, display_order: pos + 1 }
    })
    const updatedOrder = [
      ...merged.filter((g) => g.section_type !== section),
      ...nextSection.map((g, idx) => ({ ...g, display_order: idx + 1 })),
    ]
    await persistOrder(updatedOrder)
  }

  const handleDropOnRow = async (targetGame: GameRow) => {
    if (!dragId || dragId === targetGame.id) return
    const sourceGame = games.find((g) => g.id === dragId)
    if (!sourceGame || sourceGame.section_type !== targetGame.section_type) {
      setDragId(null)
      return
    }
    const sectionItems = games.filter((g) => g.section_type === targetGame.section_type)
    const fromIdx = sectionItems.findIndex((g) => g.id === dragId)
    const toIdx = sectionItems.findIndex((g) => g.id === targetGame.id)
    if (fromIdx === -1 || toIdx === -1) return
    const nextSection = [...sectionItems]
    const [moved] = nextSection.splice(fromIdx, 1)
    nextSection.splice(toIdx, 0, moved)
    setDragId(null)
    const updatedOrder = [
      ...games.filter((g) => g.section_type !== targetGame.section_type),
      ...nextSection.map((g, idx) => ({ ...g, display_order: idx + 1 })),
    ]
    await persistOrder(updatedOrder)
  }

  const sections: GameSectionType[] = [
    "hero_featured",
    "special_banner",
    "main_table_1",
    "main_table_2",
  ]

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-gray-900">
            {editingId ? "Edit Game / Banner" : "Add New Game or Featured Banner"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-gray-600 underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-gray-600 mb-1">Game Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. MOHALI-7, DISAWER"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 min-h-[42px] text-base sm:text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Slug (Optional)</label>
            <input
              type="text"
              placeholder="auto-generated"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 min-h-[42px] text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Result Time (IST) *</label>
            <input
              type="time"
              required
              value={form.result_time.slice(0, 5)}
              onChange={(e) => setForm({ ...form, result_time: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 min-h-[42px] text-base sm:text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Section Type *</label>
            <select
              value={form.section_type}
              onChange={(e) =>
                setForm({ ...form, section_type: e.target.value as GameSectionType })
              }
              className="w-full border border-gray-300 rounded-lg px-2.5 min-h-[42px] text-base sm:text-sm font-semibold bg-white"
            >
              <option value="hero_featured">hero_featured</option>
              <option value="special_banner">special_banner</option>
              <option value="main_table_1">main_table_1</option>
              <option value="main_table_2">main_table_2</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Order</label>
            <input
              type="number"
              value={form.display_order}
              onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) || 0 })}
              className="w-full border border-gray-300 rounded-lg px-3 min-h-[42px] text-base sm:text-sm font-semibold"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded border-gray-300"
            />
            Active (visible on portal)
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-black text-[#ffd800] font-bold text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-gray-800"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {editingId ? "Update Game" : "Add Game"}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500 border border-gray-200">
          Loading games...
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => {
            const items = games
              .filter((g) => g.section_type === section)
              .sort((a, b) => a.display_order - b.display_order)
            return (
              <div
                key={section}
                className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden"
              >
                <div className="bg-[#0b0d12] text-[#ffd800] px-4 py-3 flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                    {SECTION_LABELS[section]} ({items.length})
                  </h3>
                  <span className="text-[11px] text-gray-300">Drag rows or use arrows to reorder</span>
                </div>
                {items.length === 0 ? (
                  <div className="p-4 text-xs text-gray-500">No games in this section yet.</div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {items.map((g, idx) => (
                      <div
                        key={g.id}
                        draggable
                        onDragStart={() => setDragId(g.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropOnRow(g)}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 hover:bg-amber-50/40"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <GripVertical className="w-4 h-4 text-gray-400 cursor-grab shrink-0" />
                          <div className="min-w-0">
                            <span className="font-bold text-sm text-gray-900">{g.name}</span>
                            <span className="ml-2 text-xs text-gray-500">/{g.slug}</span>
                            {!g.is_active && (
                              <span className="ml-2 text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded">
                                Hidden
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-2 pl-6 sm:pl-0">
                          <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1.5 rounded">
                            {formatTime12h(g.result_time)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => moveSectionItem(section, idx, -1)}
                              disabled={idx === 0}
                              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSectionItem(section, idx, 1)}
                              disabled={idx === items.length - 1}
                              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(g.id)
                                setForm({
                                  name: g.name,
                                  slug: g.slug,
                                  result_time: g.result_time.slice(0, 5),
                                  section_type: g.section_type,
                                  display_order: g.display_order,
                                  is_active: g.is_active,
                                })
                                window.scrollTo({ top: 0, behavior: "smooth" })
                              }}
                              className="text-xs font-bold px-3 py-2 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(g)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Delete Game"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
