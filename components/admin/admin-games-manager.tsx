"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { GameRow, TableSection } from "@/lib/types"
import { formatTime12h } from "@/lib/ist"
import { toSlug } from "@/lib/validation"
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react"

type FilterTab = "all" | "active" | "draft" | "hero" | "banner" | "main_table_1" | "main_table_2"

export default function AdminGamesManager() {
  const [games, setGames] = useState<GameRow[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<FilterTab>("all")
  const [busyId, setBusyId] = useState<string | null>(null)

  // Add New Location form (name + unique key)
  const [createForm, setCreateForm] = useState({
    name: "",
    result_time: "18:00",
    table_section: "main_table_1" as TableSection,
    show_in_hero: false,
    show_in_banner: false,
    display_order: 1,
    is_active: false, // Draft by default so admin can configure before showing live
  })

  // Edit existing location form (time, order, placements — key/name locked)
  const [editForm, setEditForm] = useState({
    name: "",
    slug: "",
    result_time: "18:00",
    table_section: "main_table_1" as TableSection,
    show_in_hero: false,
    show_in_banner: false,
    display_order: 0,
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
        toast.error(json.error || "Failed to load locations")
      }
    } catch {
      toast.error("Failed to fetch locations")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGames()
  }, [loadGames])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = createForm.name.trim().toUpperCase()
    if (cleanName.length < 2) {
      toast.error("Enter a location name (e.g. CHANDIGARH)")
      return
    }
    try {
      const res = await adminFetch("/api/admin/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...createForm,
          name: cleanName,
          slug: toSlug(cleanName),
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to store location")
        return
      }
      toast.success(json.message || `${cleanName} added`)
      setCreateForm({
        name: "",
        result_time: "18:00",
        table_section: "main_table_1",
        show_in_hero: false,
        show_in_banner: false,
        display_order: games.length + 1,
        is_active: false,
      })
      setShowCreate(false)
      await loadGames()
    } catch {
      toast.error("Failed to store location")
    }
  }

  const handleQuickPatch = async (
    game: GameRow,
    patch: Partial<Pick<GameRow, "is_active" | "show_in_hero" | "show_in_banner" | "table_section">>
  ) => {
    setBusyId(game.id)
    try {
      const res = await adminFetch("/api/admin/games", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: game.id, ...patch }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || "Update failed")
        return
      }
      setGames((prev) => prev.map((item) => (item.id === game.id ? json.data : item)))
      toast.success(json.message || `${game.name} updated`)
    } catch {
      toast.error("Network error updating location")
    } finally {
      setBusyId(null)
    }
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingId) return
    try {
      const res = await adminFetch("/api/admin/games", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          result_time: editForm.result_time,
          table_section: editForm.table_section,
          show_in_hero: editForm.show_in_hero,
          show_in_banner: editForm.show_in_banner,
          display_order: editForm.display_order,
          is_active: editForm.is_active,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to update location")
        return
      }
      toast.success(json.message || "Location updated")
      setEditingId(null)
      await loadGames()
    } catch {
      toast.error("Failed to update location")
    }
  }

  const handleDelete = async (g: GameRow) => {
    if (!confirm(`Delete ${g.name} (${g.slug}) and its results permanently?`)) return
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

  const moveItem = async (list: GameRow[], idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir
    if (targetIdx < 0 || targetIdx >= list.length) return
    const copy = [...list]
    const [moved] = copy.splice(idx, 1)
    copy.splice(targetIdx, 0, moved)

    const items = copy.map((g, i) => ({ id: g.id, display_order: i + 1 }))
    const res = await adminFetch("/api/admin/games", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    })
    const json = await res.json()
    if (json.success) {
      toast.success("Display order updated")
      await loadGames()
    } else {
      toast.error(json.error || "Reorder failed")
    }
  }

  const filtered = games.filter((g) => {
    const q = search.trim().toLowerCase()
    const matchText = !q || g.name.toLowerCase().includes(q) || g.slug.toLowerCase().includes(q)
    if (!matchText) return false
    if (filter === "active") return g.is_active
    if (filter === "draft") return !g.is_active
    if (filter === "hero") return g.show_in_hero
    if (filter === "banner") return g.show_in_banner
    if (filter === "main_table_1") return g.table_section === "main_table_1"
    if (filter === "main_table_2") return g.table_section === "main_table_2"
    return true
  })

  const previewSlug = toSlug(createForm.name)

  return (
    <div className="space-y-3">
      {/* Top Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-3 sm:p-4 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
              Locations & Display Placements ({games.length})
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500">
              One unique key per location. Toggle Hero, Banner, Table 1/2, or keep hidden as Draft.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 h-9 text-xs sm:text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setShowCreate((prev) => !prev)
              }}
              className="inline-flex items-center gap-1 bg-[#0b0d12] text-[#ffd800] font-bold text-xs px-3 h-9 rounded-lg hover:bg-slate-800 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showCreate ? "Close" : "Add Location"}</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1 overflow-x-auto pt-1.5 border-t border-slate-100">
          {[
            { id: "all", label: `All (${games.length})` },
            { id: "active", label: `Live (${games.filter((g) => g.is_active).length})` },
            { id: "draft", label: `Draft (${games.filter((g) => !g.is_active).length})` },
            { id: "hero", label: `Hero (${games.filter((g) => g.show_in_hero).length})` },
            { id: "banner", label: `Banner (${games.filter((g) => g.show_in_banner).length})` },
            { id: "main_table_1", label: "Table 1" },
            { id: "main_table_2", label: "Table 2" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as FilterTab)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? "bg-slate-900 text-[#ffd800]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add New Unique Location Form (Collapsible) */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border-2 border-amber-400 rounded-xl p-3.5 sm:p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">
              Store New Location (e.g. CHANDIGARH)
            </h3>
            {previewSlug && (
              <span className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                Key: {previewSlug}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Location Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CHANDIGARH"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 h-9 text-xs sm:text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Result Time (IST) *
              </label>
              <input
                type="time"
                required
                value={createForm.result_time}
                onChange={(e) => setCreateForm({ ...createForm, result_time: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 h-9 text-xs sm:text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Table Placement
              </label>
              <select
                value={createForm.table_section}
                onChange={(e) =>
                  setCreateForm({ ...createForm, table_section: e.target.value as TableSection })
                }
                className="w-full border border-slate-300 rounded-lg px-2.5 h-9 text-xs sm:text-sm font-semibold bg-white"
              >
                <option value="main_table_1">Main Table 1</option>
                <option value="main_table_2">Main Table 2</option>
                <option value="none">None (Hero/Banner only)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Order</label>
              <input
                type="number"
                value={createForm.display_order}
                onChange={(e) =>
                  setCreateForm({ ...createForm, display_order: Number(e.target.value) || 0 })
                }
                className="w-full border border-slate-300 rounded-lg px-3 h-9 text-xs sm:text-sm font-semibold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-700 pt-1">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={createForm.show_in_hero}
                onChange={(e) => setCreateForm({ ...createForm, show_in_hero: e.target.checked })}
              />
              Show in Black Hero
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={createForm.show_in_banner}
                onChange={(e) => setCreateForm({ ...createForm, show_in_banner: e.target.checked })}
              />
              Show in Yellow Banner
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-emerald-700">
              <input
                type="checkbox"
                checked={createForm.is_active}
                onChange={(e) => setCreateForm({ ...createForm, is_active: e.target.checked })}
              />
              Enable on Public Frontend immediately (uncheck to store as Draft)
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-[#ffd800] text-black border border-amber-500 font-extrabold text-xs px-4 py-1.5 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Store Location
            </button>
          </div>
        </form>
      )}

      {/* Edit Time & Order Drawer (Name & Unique Key Stay Locked) */}
      {editingId && (
        <form
          onSubmit={handleSaveEdit}
          className="bg-white border-2 border-slate-900 rounded-xl p-3.5 sm:p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-extrabold text-slate-900">{editForm.name}</span>
              <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                /{editForm.slug} (locked key)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="text-xs font-bold text-slate-500 underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Result Time (IST)
              </label>
              <input
                type="time"
                required
                value={editForm.result_time}
                onChange={(e) => setEditForm({ ...editForm, result_time: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-2.5 h-9 text-xs sm:text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Table Section
              </label>
              <select
                value={editForm.table_section}
                onChange={(e) =>
                  setEditForm({ ...editForm, table_section: e.target.value as TableSection })
                }
                className="w-full border border-slate-300 rounded-lg px-2.5 h-9 text-xs sm:text-sm font-semibold bg-white"
              >
                <option value="main_table_1">Main Table 1</option>
                <option value="main_table_2">Main Table 2</option>
                <option value="none">None</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Order</label>
              <input
                type="number"
                value={editForm.display_order}
                onChange={(e) =>
                  setEditForm({ ...editForm, display_order: Number(e.target.value) || 0 })
                }
                className="w-full border border-slate-300 rounded-lg px-2.5 h-9 text-xs sm:text-sm font-semibold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-700">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editForm.show_in_hero}
                  onChange={(e) => setEditForm({ ...editForm, show_in_hero: e.target.checked })}
                />
                Hero
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editForm.show_in_banner}
                  onChange={(e) => setEditForm({ ...editForm, show_in_banner: e.target.checked })}
                />
                Banner
              </label>
              <label className="inline-flex items-center gap-1.5 text-emerald-700">
                <input
                  type="checkbox"
                  checked={editForm.is_active}
                  onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                />
                Frontend Live
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-slate-900 text-[#ffd800] font-bold text-xs px-4 py-1.5 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Master Locations List */}
      {loading ? (
        <div className="bg-white rounded-xl p-6 text-center text-xs text-slate-500 border border-slate-200">
          Loading locations...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-6 text-center text-xs text-slate-500 border border-slate-200">
          No locations match this filter.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((g, idx) => {
            const busy = busyId === g.id
            return (
              <div
                key={g.id}
                className={`bg-white border rounded-xl p-3 shadow-2xs transition-opacity ${
                  g.is_active ? "border-slate-200" : "border-dashed border-slate-300 bg-slate-50/70"
                } ${busy ? "opacity-60 pointer-events-none" : ""}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                  {/* Left: Unique Location Info */}
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-extrabold text-[13px] text-slate-900">
                          {g.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          /{g.slug}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 mt-0.5">
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="w-3 h-3 text-amber-500" />
                          {formatTime12h(g.result_time)}
                        </span>
                        <span>• Order #{g.display_order}</span>
                      </div>
                    </div>

                    {/* Frontend Live / Draft Switch */}
                    <button
                      type="button"
                      onClick={() => handleQuickPatch(g, { is_active: !g.is_active })}
                      className={`lg:hidden inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-extrabold border shrink-0 ${
                        g.is_active
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                          : "bg-slate-200 text-slate-700 border-slate-300"
                      }`}
                    >
                      {g.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {g.is_active ? "Live" : "Draft"}
                    </button>
                  </div>

                  {/* Right: 1-Tap Multi-Placement Controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickPatch(g, { is_active: !g.is_active })}
                      className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        g.is_active
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                          : "bg-slate-200 text-slate-700 border-slate-300"
                      }`}
                      title="Toggle public frontend visibility"
                    >
                      {g.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {g.is_active ? "Frontend ON" : "Hidden Draft"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickPatch(g, { show_in_hero: !g.show_in_hero })}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        g.show_in_hero
                          ? "bg-slate-900 text-[#ffd800] border-slate-900"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      Hero
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickPatch(g, { show_in_banner: !g.show_in_banner })}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        g.show_in_banner
                          ? "bg-[#ffd800] text-black border-amber-500"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      Banner
                    </button>

                    <select
                      aria-label={`Table placement for ${g.name}`}
                      value={g.table_section}
                      onChange={(e) =>
                        handleQuickPatch(g, { table_section: e.target.value as TableSection })
                      }
                      className="border border-slate-300 rounded-lg px-2 py-1 text-[11px] font-bold bg-white"
                    >
                      <option value="main_table_1">Table 1</option>
                      <option value="main_table_2">Table 2</option>
                      <option value="none">No Table</option>
                    </select>

                    <div className="flex items-center gap-1 ml-auto sm:ml-0">
                      <button
                        type="button"
                        onClick={() => moveItem(filtered, idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(filtered, idx, 1)}
                        disabled={idx === filtered.length - 1}
                        className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCreate(false)
                          setEditingId(g.id)
                          setEditForm({
                            name: g.name,
                            slug: g.slug,
                            result_time: g.result_time.slice(0, 5),
                            table_section: g.table_section,
                            show_in_hero: g.show_in_hero,
                            show_in_banner: g.show_in_banner,
                            display_order: g.display_order,
                            is_active: g.is_active,
                          })
                          window.scrollTo({ top: 0, behavior: "smooth" })
                        }}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200"
                      >
                        Time
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(g)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Delete Location"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
