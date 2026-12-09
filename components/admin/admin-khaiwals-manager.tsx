"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { KhaiwalCardRow, KhaiwalTiming } from "@/lib/types"
import { Crown, Plus, Save, Trash2 } from "lucide-react"

const DEFAULT_TIMINGS: KhaiwalTiming[] = [
  { label: "DELHI BAZAR", time: "2:55 PM" },
  { label: "SHRI GANESH", time: "4:25 PM" },
  { label: "FARIDABAD", time: "5:50 PM" },
  { label: "GHAZIABAD", time: "9:20 PM" },
  { label: "GALI", time: "11:20 PM" },
  { label: "DISAWAR", time: "2:00 AM" },
]

export default function AdminKhaiwalsManager() {
  const [cards, setCards] = useState<KhaiwalCardRow[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    header_tag: "--सीधे सट्टा कंपनी का No 1 खाईवाल--",
    name: "",
    crown_count: 2,
    cta_label: "Game play करने के लिये नीचे लिंक पर क्लिक करे",
    cta_url: "https://wa.me/919999999999",
    display_order: 1,
    is_active: true,
    timings: DEFAULT_TIMINGS as KhaiwalTiming[],
  })

  const loadCards = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminFetch("/api/admin/khaiwals")
      const json = await res.json()
      if (json.success) setCards(json.data || [])
    } catch {
      toast.error("Failed to fetch Khaiwal cards")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCards()
  }, [loadCards])

  const resetForm = () => {
    setEditingId(null)
    setForm({
      header_tag: "--सीधे सट्टा कंपनी का No 1 खाईवाल--",
      name: "",
      crown_count: 2,
      cta_label: "Game play करने के लिये नीचे लिंक पर क्लिक करे",
      cta_url: "https://wa.me/919999999999",
      display_order: cards.length + 1,
      is_active: true,
      timings: DEFAULT_TIMINGS,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = editingId ? { id: editingId, ...form } : form
    const method = editingId ? "PUT" : "POST"
    const res = await adminFetch("/api/admin/khaiwals", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (!res.ok || !json.success) {
      toast.error(json.error || "Failed to save Khaiwal card")
      return
    }
    toast.success(json.message || "Khaiwal card saved")
    resetForm()
    await loadCards()
  }

  const handleDelete = async (card: KhaiwalCardRow) => {
    if (!confirm(`Delete ${card.name}?`)) return
    const res = await adminFetch(`/api/admin/khaiwals?id=${encodeURIComponent(card.id)}`, {
      method: "DELETE",
    })
    const json = await res.json()
    if (json.success) {
      toast.success("Khaiwal card deleted")
      await loadCards()
    } else {
      toast.error(json.error || "Failed to delete")
    }
  }

  const updateTimingRow = (idx: number, key: "label" | "time", value: string) => {
    setForm((prev) => ({
      ...prev,
      timings: prev.timings.map((t, i) => (i === idx ? { ...t, [key]: value } : t)),
    }))
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" />
            {editingId ? "Edit Khaiwal Card" : "Add Khaiwal / Advertiser Card"}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Header Tag</label>
            <input
              type="text"
              value={form.header_tag}
              onChange={(e) => setForm({ ...form, header_tag: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Khaiwal Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. RAMAN BHAI KHAIWAL"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-bold"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Crowns (1-3)</label>
              <input
                type="number"
                min={1}
                max={3}
                value={form.crown_count}
                onChange={(e) => setForm({ ...form, crown_count: Number(e.target.value) || 2 })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Display Order</label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) || 0 })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">CTA Label</label>
            <input
              type="text"
              value={form.cta_label}
              onChange={(e) => setForm({ ...form, cta_label: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-600 mb-1">
              WhatsApp / Play URL *
            </label>
            <input
              type="url"
              required
              value={form.cta_url}
              onChange={(e) => setForm({ ...form, cta_url: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-gray-200 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-gray-700">
              Game Timings Repeater ({form.timings.length} rows)
            </span>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  timings: [...prev.timings, { label: "", time: "" }],
                }))
              }
              className="inline-flex items-center gap-1 text-xs font-bold bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded"
            >
              <Plus className="w-3.5 h-3.5" /> Add Timing Row
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {form.timings.map((t, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_92px_36px] sm:grid-cols-[1fr_112px_36px] gap-1.5 items-center">
                <input
                  type="text"
                  placeholder="Game label (e.g. GALI)"
                  value={t.label}
                  onChange={(e) => updateTimingRow(idx, "label", e.target.value)}
                  className="min-w-0 border border-gray-300 rounded px-2.5 min-h-[40px] text-base sm:text-xs font-semibold"
                />
                <input
                  type="text"
                  placeholder="11:20 PM"
                  value={t.time}
                  onChange={(e) => updateTimingRow(idx, "time", e.target.value)}
                  className="min-w-0 border border-gray-300 rounded px-2 min-h-[40px] text-base sm:text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      timings: prev.timings.filter((_, i) => i !== idx),
                    }))
                  }
                  className="h-10 w-9 flex items-center justify-center text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Active on Homepage
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-black text-[#ffd800] font-bold text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-gray-800"
          >
            <Save className="w-4 h-4" />
            {editingId ? "Update Khaiwal Card" : "Create Khaiwal Card"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full bg-white p-6 text-center text-gray-500 rounded-xl border">
            Loading Khaiwal cards...
          </div>
        ) : (
          cards.map((card) => (
            <div
              key={card.id}
              className="bg-gradient-to-b from-[#fef08a] to-[#fef9c3] border-2 border-dashed border-red-500 rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-[11px] font-bold text-center text-gray-800">
                  {card.header_tag}
                </div>
                <div className="text-sm font-extrabold text-center text-black mt-1">
                  {"👑".repeat(card.crown_count)} {card.name} {"👑".repeat(card.crown_count)}
                </div>
                <div className="mt-2 space-y-1 text-xs">
                  {(card.timings || []).map((t, i) => (
                    <div key={i} className="flex justify-between font-semibold text-gray-900">
                      <span>⏰ {t.label}</span>
                      <span>{t.time}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-amber-400/60 pt-2">
                <span className="text-[11px] font-bold text-gray-700">
                  Order #{card.display_order} {card.is_active ? "• Live" : "• Hidden"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(card.id)
                      setForm({
                        header_tag: card.header_tag,
                        name: card.name,
                        crown_count: card.crown_count,
                        cta_label: card.cta_label,
                        cta_url: card.cta_url,
                        display_order: card.display_order,
                        is_active: card.is_active,
                        timings: Array.isArray(card.timings) ? card.timings : DEFAULT_TIMINGS,
                      })
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }}
                    className="text-xs font-bold px-2.5 py-1 bg-black text-[#ffd800] rounded"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(card)}
                    className="p-1 text-red-600 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
