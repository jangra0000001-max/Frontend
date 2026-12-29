"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { KhaiwalCardRow, KhaiwalRate, KhaiwalTiming } from "@/lib/types"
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
    rate_list_title: "",
    rates: [] as KhaiwalRate[],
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
      rate_list_title: "",
      rates: [],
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

  const updateRateRow = (idx: number, key: "label" | "value", value: string) => {
    setForm((prev) => ({
      ...prev,
      rates: prev.rates.map((r, i) => (i === idx ? { ...r, [key]: value } : r)),
    }))
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white/80 backdrop-blur-xl border border-white/90 ring-1 ring-slate-900/5 rounded-3xl p-4 sm:p-6 shadow-[0_8px_30px_rgb(15,23,42,0.05)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-600 shadow-inner">
              <Crown className="w-4 h-4" />
            </span>
            <span>{editingId ? "Edit Khaiwal Card" : "Add Khaiwal / Advertiser Card"}</span>
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full active:scale-95 transition-all"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Header Tag
            </label>
            <input
              type="text"
              value={form.header_tag}
              onChange={(e) => setForm({ ...form, header_tag: e.target.value })}
              className="w-full border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-sm focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Khaiwal Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. RAMAN BHAI KHAIWAL"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-sm font-bold focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Crowns (1-3)
              </label>
              <input
                type="number"
                min={1}
                max={3}
                value={form.crown_count}
                onChange={(e) => setForm({ ...form, crown_count: Number(e.target.value) || 2 })}
                className="w-full border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-sm font-semibold focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Order
              </label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) || 0 })}
                className="w-full border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-sm font-semibold focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              CTA Label
            </label>
            <input
              type="text"
              value={form.cta_label}
              onChange={(e) => setForm({ ...form, cta_label: e.target.value })}
              className="w-full border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-sm focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              WhatsApp / Play URL *
            </label>
            <input
              type="url"
              required
              value={form.cta_url}
              onChange={(e) => setForm({ ...form, cta_url: e.target.value })}
              className="w-full border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-sm focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="space-y-2.5 border-t border-slate-200/70 pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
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
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-1.5 rounded-full active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Timing Row
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {form.timings.map((t, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[1fr_92px_36px] sm:grid-cols-[1fr_112px_36px] gap-1.5 items-center bg-slate-50/70 border border-slate-200/70 rounded-2xl p-1.5"
              >
                <input
                  type="text"
                  placeholder="Game label (e.g. GALI)"
                  value={t.label}
                  onChange={(e) => updateTimingRow(idx, "label", e.target.value)}
                  className="min-w-0 border border-slate-200 bg-white rounded-xl px-2.5 min-h-[38px] text-base sm:text-xs font-semibold focus:border-slate-900 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="11:20 PM"
                  value={t.time}
                  onChange={(e) => updateTimingRow(idx, "time", e.target.value)}
                  className="min-w-0 border border-slate-200 bg-white rounded-xl px-2 min-h-[38px] text-base sm:text-xs font-semibold focus:border-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      timings: prev.timings.filter((_, i) => i !== idx),
                    }))
                  }
                  className="h-9 w-9 flex items-center justify-center text-rose-500 hover:bg-rose-50 rounded-full active:scale-95 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 border-t border-slate-200/70 pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
              Rate List — Optional ({form.rates.length} rows)
            </span>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  rates: [...prev.rates, { label: "", value: "" }],
                }))
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-1.5 rounded-full active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Rate Row
            </button>
          </div>

          <input
            type="text"
            aria-label="Rate list heading"
            placeholder="Optional heading (default: 🤑 Rate list 💸)"
            value={form.rate_list_title}
            onChange={(e) => setForm({ ...form, rate_list_title: e.target.value })}
            className="w-full sm:max-w-sm border border-slate-200 bg-white/85 rounded-2xl px-3.5 py-2 text-base sm:text-xs font-semibold focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 focus:outline-none transition-all"
          />

          {form.rates.length === 0 ? (
            <p className="text-[11px] text-slate-500">
              Leave empty to hide the Rate list on this card.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {form.rates.map((r, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_92px_36px] sm:grid-cols-[1fr_112px_36px] gap-1.5 items-center bg-slate-50/70 border border-slate-200/70 rounded-2xl p-1.5"
                >
                  <input
                    type="text"
                    aria-label={`Rate label ${idx + 1}`}
                    placeholder="e.g. जोड़ी रेट 10"
                    value={r.label}
                    onChange={(e) => updateRateRow(idx, "label", e.target.value)}
                    className="min-w-0 border border-slate-200 bg-white rounded-xl px-2.5 min-h-[38px] text-base sm:text-xs font-semibold focus:border-slate-900 focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label={`Rate value ${idx + 1}`}
                    placeholder="e.g. 960"
                    value={r.value}
                    onChange={(e) => updateRateRow(idx, "value", e.target.value)}
                    className="min-w-0 border border-slate-200 bg-white rounded-xl px-2 min-h-[38px] text-base sm:text-xs font-semibold focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={`Remove rate row ${idx + 1}`}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        rates: prev.rates.filter((_, i) => i !== idx),
                      }))
                    }
                    className="h-9 w-9 flex items-center justify-center text-rose-500 hover:bg-rose-50 rounded-full active:scale-95 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, is_active: !form.is_active })}
            className={`inline-flex items-center gap-2 text-xs font-extrabold px-3.5 py-2 rounded-full border transition-all active:scale-95 ${
              form.is_active
                ? "bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm"
                : "bg-slate-100 border-slate-200 text-slate-500"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                form.is_active ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
            {form.is_active ? "Active on Homepage" : "Hidden on Homepage"}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-gradient-to-b from-[#ffe14d] to-[#ffd000] hover:brightness-95 text-slate-950 font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full border border-amber-400/80 shadow-sm active:scale-95 transition-all"
          >
            <Save className="w-4 h-4" />
            {editingId ? "Update Khaiwal Card" : "Create Khaiwal Card"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full bg-white/80 backdrop-blur-xl border border-white/90 ring-1 ring-slate-900/5 p-8 text-center text-slate-500 rounded-3xl shadow-sm">
            Loading Khaiwal cards...
          </div>
        ) : (
          cards.map((card) => (
            <div
              key={card.id}
              className="bg-gradient-to-b from-amber-100/85 via-amber-50/90 to-white/90 backdrop-blur-xl border border-amber-300/80 ring-1 ring-amber-400/20 rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-[0_8px_28px_rgb(245,158,11,0.08)]"
            >
              <div>
                <div className="text-[11px] font-bold text-center text-slate-700">
                  {card.header_tag}
                </div>
                <div className="text-sm font-extrabold text-center text-slate-950 mt-1">
                  {"👑".repeat(card.crown_count)} {card.name} {"👑".repeat(card.crown_count)}
                </div>
                <div className="mt-3 space-y-1.5 text-xs bg-white/65 rounded-2xl p-3 border border-amber-200/70">
                  {(card.timings || []).map((t, i) => (
                    <div key={i} className="flex justify-between font-semibold text-slate-800">
                      <span>⏰ {t.label}</span>
                      <span className="tabular-nums">{t.time}</span>
                    </div>
                  ))}
                </div>
                {Array.isArray(card.rates) &&
                  card.rates.some((r) => (r?.label || "").trim() || (r?.value || "").trim()) && (
                    <div className="mt-2 space-y-1 text-xs bg-white/65 rounded-2xl p-3 border border-amber-200/70">
                      <div className="font-extrabold text-center text-slate-900">
                        {(card.rate_list_title || "").trim() || "🤑 Rate list 💸"}
                      </div>
                      {card.rates
                        .filter((r) => (r?.label || "").trim() || (r?.value || "").trim())
                        .map((r, i) => (
                          <div
                            key={i}
                            className="flex justify-between font-semibold text-slate-800"
                          >
                            <span>{r.label}</span>
                            <span className="tabular-nums">{r.value}</span>
                          </div>
                        ))}
                    </div>
                  )}
              </div>
              <div className="flex items-center justify-between border-t border-amber-300/50 pt-3">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    card.is_active
                      ? "bg-emerald-50/90 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-500 border border-slate-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      card.is_active ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  #{card.display_order} • {card.is_active ? "Live" : "Hidden"}
                </span>
                <div className="flex items-center gap-1.5">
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
                        rate_list_title: card.rate_list_title || "",
                        rates: Array.isArray(card.rates) ? card.rates : [],
                      })
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }}
                    className="text-xs font-bold px-3.5 py-1.5 bg-slate-900 hover:bg-black text-[#ffd800] rounded-full shadow-sm active:scale-95 transition-all"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(card)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-full active:scale-95 transition-all"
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
