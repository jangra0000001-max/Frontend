"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { adminFetch } from "@/lib/admin-fetch"
import { Plus, Save, Trash2 } from "lucide-react"

type SubSection = "config" | "info" | "faqs" | "blogs" | "pages"

const PAGE_SLUGS = [
  { slug: "about-us", label: "About Us" },
  { slug: "contact-us", label: "Contact Us" },
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "terms-and-conditions", label: "Terms & Conditions" },
  { slug: "disclaimer", label: "Legal Disclaimer" },
]

export default function AdminSiteContent() {
  const [sub, setSub] = useState<SubSection>("config")

  // Site config state
  const [cfg, setCfg] = useState<Record<string, any>>({
    site_title: "A7SATTA OFFICIAL",
    site_logo_text: "A7SATTA",
    marquee_text: "",
    hero_top_hindi_tagline: "",
    whatsapp_promo_text: "",
    whatsapp_channel_url: "",
    highlight_notice_1: "",
    highlight_notice_1_url: "",
    highlight_notice_2: "",
    highlight_notice_2_url: "",
    contact_greeting: "",
    contact_description: "",
    contact_person_name: "ARUN BHAI",
    contact_warning_note: "",
    contact_whatsapp_url: "",
    contact_telegram_url: "",
    default_chart_year: 2026,
    footer_copyright: "",
    footer_disclaimer: "",
    seo_title: "",
    seo_description: "",
    seo_keywords: "",
  })
  const [savingCfg, setSavingCfg] = useState(false)

  // Info blocks state
  const [infoBlocks, setInfoBlocks] = useState<any[]>([])
  const [editingInfoId, setEditingInfoId] = useState<string | null>(null)
  const [infoForm, setInfoForm] = useState({
    title: "",
    content: "",
    display_order: 1,
    is_active: true,
  })

  // FAQs state
  const [faqs, setFaqs] = useState<any[]>([])
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null)
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    display_order: 1,
    is_active: true,
  })

  // Blogs state
  const [blogs, setBlogs] = useState<any[]>([])
  const [editingBlogSlug, setEditingBlogSlug] = useState<string | null>(null)
  const [blogForm, setBlogForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "/placeholder.jpg",
    tags: "",
    author: "Editorial Team",
    seo_title: "",
    seo_description: "",
    is_published: true,
  })

  // Legal Pages state
  const [selectedPageSlug, setSelectedPageSlug] = useState("about-us")
  const [pageForm, setPageForm] = useState({
    title: "",
    content: "",
    seo_title: "",
    seo_description: "",
    is_published: true,
  })

  const loadAll = useCallback(async () => {
    try {
      const [cfgRes, infoRes, faqRes, blogRes] = await Promise.all([
        adminFetch("/api/admin/site-config"),
        adminFetch("/api/admin/info-blocks"),
        adminFetch("/api/faqs?all=true"),
        adminFetch("/api/blogs?all=true&limit=50"),
      ])
      const [c, i, f, b] = await Promise.all([
        cfgRes.json(),
        infoRes.json(),
        faqRes.json(),
        blogRes.json(),
      ])
      if (c.success && c.data) setCfg((prev) => ({ ...prev, ...c.data }))
      if (i.success) setInfoBlocks(i.data || [])
      if (f.success) setFaqs(f.data || [])
      if (b.success) setBlogs(b.data || [])
    } catch {
      toast.error("Failed to load content configuration")
    }
  }, [])

  const loadPage = useCallback(async (slug: string) => {
    const res = await adminFetch(`/api/pages/${slug}`)
    const json = await res.json()
    if (json.success && json.data) {
      setPageForm({
        title: json.data.title || "",
        content: json.data.content || "",
        seo_title: json.data.seo_title || "",
        seo_description: json.data.seo_description || "",
        is_published: json.data.is_published !== false,
      })
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    loadPage(selectedPageSlug)
  }, [selectedPageSlug, loadPage])

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingCfg(true)
    try {
      const res = await adminFetch("/api/admin/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      })
      const json = await res.json()
      if (json.success) toast.success("Site configuration saved")
      else toast.error(json.error || "Failed to save site config")
    } finally {
      setSavingCfg(false)
    }
  }

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = editingInfoId ? { id: editingInfoId, ...infoForm } : infoForm
    const res = await adminFetch("/api/admin/info-blocks", {
      method: editingInfoId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    if (json.success) {
      toast.success("Info block saved")
      setEditingInfoId(null)
      setInfoForm({ title: "", content: "", display_order: infoBlocks.length + 1, is_active: true })
      loadAll()
    } else toast.error(json.error || "Failed to save info block")
  }

  const handleDeleteInfo = async (id: string) => {
    if (!confirm("Delete this info block?")) return
    const res = await adminFetch(`/api/admin/info-blocks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    const json = await res.json()
    if (json.success) {
      toast.success("Info block deleted")
      loadAll()
    }
  }

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editingFaqId ? `/api/faqs/${editingFaqId}` : "/api/faqs"
    const res = await adminFetch(url, {
      method: editingFaqId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(faqForm),
    })
    const json = await res.json()
    if (json.success) {
      toast.success("FAQ saved")
      setEditingFaqId(null)
      setFaqForm({ question: "", answer: "", display_order: faqs.length + 1, is_active: true })
      loadAll()
    } else toast.error(json.error || "Failed to save FAQ")
  }

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("Delete this FAQ?")) return
    const res = await adminFetch(`/api/faqs/${id}`, { method: "DELETE" })
    const json = await res.json()
    if (json.success) {
      toast.success("FAQ deleted")
      loadAll()
    }
  }

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editingBlogSlug ? `/api/blogs/${editingBlogSlug}` : "/api/blogs"
    const res = await adminFetch(url, {
      method: editingBlogSlug ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...blogForm,
        tags: blogForm.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    })
    const json = await res.json()
    if (json.success) {
      toast.success("Blog saved")
      setEditingBlogSlug(null)
      setBlogForm({
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        cover_image: "/placeholder.jpg",
        tags: "",
        author: "Editorial Team",
        seo_title: "",
        seo_description: "",
        is_published: true,
      })
      loadAll()
    } else toast.error(json.error || "Failed to save blog")
  }

  const handleDeleteBlog = async (slug: string) => {
    if (!confirm("Delete this blog post?")) return
    const res = await adminFetch(`/api/blogs/${slug}`, { method: "DELETE" })
    const json = await res.json()
    if (json.success) {
      toast.success("Blog deleted")
      loadAll()
    }
  }

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await adminFetch(`/api/pages/${selectedPageSlug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pageForm),
    })
    const json = await res.json()
    if (json.success) toast.success("Page saved")
    else toast.error(json.error || "Failed to save page")
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 bg-white border border-gray-200 rounded-xl p-2 shadow-sm">
        {[
          { id: "config", label: "Site Config & ARUN BHAI" },
          { id: "info", label: `Info Blocks (${infoBlocks.length})` },
          { id: "faqs", label: `FAQs (${faqs.length})` },
          { id: "blogs", label: `Blogs (${blogs.length})` },
          { id: "pages", label: "Legal Pages" },
        ].map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSub(item.id as SubSection)}
            className={`px-3 py-2 rounded-lg text-xs font-extrabold transition-colors text-center ${
              idx === 0 ? "col-span-2 sm:col-span-1" : ""
            } ${
              sub === item.id
                ? "bg-black text-[#ffd800]"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sub === "config" && (
        <form
          onSubmit={handleSaveConfig}
          className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="text-lg font-extrabold text-gray-900">
              Global Site Content, Notice Strips & Advertiser Box
            </h2>
            <button
              type="submit"
              disabled={savingCfg}
              className="inline-flex items-center gap-1.5 bg-[#ffd800] text-black border border-black font-extrabold text-xs px-4 py-2 rounded-lg"
            >
              <Save className="w-4 h-4" />
              {savingCfg ? "Saving..." : "Save Settings"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Site Banner Title</label>
              <input
                value={cfg.site_title || ""}
                onChange={(e) => setCfg({ ...cfg, site_title: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Nav Logo Pill Text</label>
              <input
                value={cfg.site_logo_text || ""}
                onChange={(e) => setCfg({ ...cfg, site_logo_text: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 font-semibold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">Top Marquee Ticker</label>
              <input
                value={cfg.marquee_text || ""}
                onChange={(e) => setCfg({ ...cfg, marquee_text: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Hero Top Hindi Tagline
              </label>
              <textarea
                rows={2}
                value={cfg.hero_top_hindi_tagline || ""}
                onChange={(e) => setCfg({ ...cfg, hero_top_hindi_tagline: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                WhatsApp Promo Heading
              </label>
              <input
                value={cfg.whatsapp_promo_text || ""}
                onChange={(e) => setCfg({ ...cfg, whatsapp_promo_text: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                WhatsApp Channel URL
              </label>
              <input
                type="url"
                value={cfg.whatsapp_channel_url || ""}
                onChange={(e) => setCfg({ ...cfg, whatsapp_channel_url: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Highlight Notice 1</label>
              <input
                value={cfg.highlight_notice_1 || ""}
                onChange={(e) => setCfg({ ...cfg, highlight_notice_1: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Highlight Notice 1 URL
              </label>
              <input
                value={cfg.highlight_notice_1_url || ""}
                onChange={(e) => setCfg({ ...cfg, highlight_notice_1_url: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Highlight Notice 2</label>
              <input
                value={cfg.highlight_notice_2 || ""}
                onChange={(e) => setCfg({ ...cfg, highlight_notice_2: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Highlight Notice 2 URL
              </label>
              <input
                value={cfg.highlight_notice_2_url || ""}
                onChange={(e) => setCfg({ ...cfg, highlight_notice_2_url: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div className="md:col-span-2 border-t pt-3">
              <h3 className="text-sm font-extrabold text-amber-800 uppercase mb-2">
                Contact / Advertisement Box (ARUN BHAI Section)
              </h3>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Contact Greeting</label>
              <input
                value={cfg.contact_greeting || ""}
                onChange={(e) => setCfg({ ...cfg, contact_greeting: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Contact Person Name (e.g. ARUN BHAI)
              </label>
              <input
                value={cfg.contact_person_name || ""}
                onChange={(e) => setCfg({ ...cfg, contact_person_name: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 font-bold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Contact Description (Hindi/English)
              </label>
              <textarea
                rows={2}
                value={cfg.contact_description || ""}
                onChange={(e) => setCfg({ ...cfg, contact_description: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Contact Warning Note
              </label>
              <textarea
                rows={2}
                value={cfg.contact_warning_note || ""}
                onChange={(e) => setCfg({ ...cfg, contact_warning_note: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Contact WhatsApp URL
              </label>
              <input
                type="url"
                value={cfg.contact_whatsapp_url || ""}
                onChange={(e) => setCfg({ ...cfg, contact_whatsapp_url: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Contact Telegram URL
              </label>
              <input
                type="url"
                value={cfg.contact_telegram_url || ""}
                onChange={(e) => setCfg({ ...cfg, contact_telegram_url: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div className="md:col-span-2 border-t pt-3">
              <h3 className="text-sm font-extrabold text-gray-800 uppercase mb-2">
                Charts, Footer & SEO
              </h3>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Default Chart Year
              </label>
              <input
                type="number"
                value={cfg.default_chart_year || 2026}
                onChange={(e) =>
                  setCfg({ ...cfg, default_chart_year: Number(e.target.value) || 2026 })
                }
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Footer Copyright Text
              </label>
              <input
                value={cfg.footer_copyright || ""}
                onChange={(e) => setCfg({ ...cfg, footer_copyright: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Footer Legal Disclaimer
              </label>
              <textarea
                rows={2}
                value={cfg.footer_disclaimer || ""}
                onChange={(e) => setCfg({ ...cfg, footer_disclaimer: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">SEO Title</label>
              <input
                value={cfg.seo_title || ""}
                onChange={(e) => setCfg({ ...cfg, seo_title: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">SEO Keywords</label>
              <input
                value={cfg.seo_keywords || ""}
                onChange={(e) => setCfg({ ...cfg, seo_keywords: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">SEO Description</label>
              <textarea
                rows={2}
                value={cfg.seo_description || ""}
                onChange={(e) => setCfg({ ...cfg, seo_description: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>
        </form>
      )}

      {sub === "info" && (
        <div className="space-y-4">
          <form onSubmit={handleSaveInfo} className="bg-white border rounded-xl p-4 space-y-3">
            <h3 className="font-extrabold text-sm">
              {editingInfoId ? "Edit Info Block" : "Add Homepage Info Block"}
            </h3>
            <input
              required
              placeholder="Gold Bar Heading (e.g. What is Satta?)"
              value={infoForm.title}
              onChange={(e) => setInfoForm({ ...infoForm, title: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm font-semibold"
            />
            <textarea
              required
              rows={3}
              placeholder="Paragraph text..."
              value={infoForm.content}
              onChange={(e) => setInfoForm({ ...infoForm, content: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={infoForm.display_order}
                onChange={(e) =>
                  setInfoForm({ ...infoForm, display_order: Number(e.target.value) || 0 })
                }
                className="w-24 border rounded-lg px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 bg-black text-[#ffd800] text-xs font-bold px-4 py-2 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> Save Block
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {infoBlocks.map((b) => (
              <div key={b.id} className="bg-white border rounded-xl p-3 flex justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{b.title}</div>
                  <div className="text-xs text-gray-600 line-clamp-2">{b.content}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingInfoId(b.id)
                      setInfoForm({
                        title: b.title,
                        content: b.content,
                        display_order: b.display_order || 0,
                        is_active: b.is_active !== false,
                      })
                    }}
                    className="text-xs font-bold px-2.5 py-1 bg-amber-100 rounded"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteInfo(b.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === "faqs" && (
        <div className="space-y-4">
          <form onSubmit={handleSaveFaq} className="bg-white border rounded-xl p-4 space-y-3">
            <h3 className="font-extrabold text-sm">{editingFaqId ? "Edit FAQ" : "Add FAQ"}</h3>
            <input
              required
              placeholder="Question"
              value={faqForm.question}
              onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm font-semibold"
            />
            <textarea
              required
              rows={3}
              placeholder="Answer"
              value={faqForm.answer}
              onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-black text-[#ffd800] text-xs font-bold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" /> Save FAQ
            </button>
          </form>

          <div className="space-y-2">
            {faqs.map((f) => (
              <div key={f.id} className="bg-white border rounded-xl p-3 flex justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{f.question}</div>
                  <div className="text-xs text-gray-600">{f.answer}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFaqId(f.id)
                      setFaqForm({
                        question: f.question,
                        answer: f.answer,
                        display_order: f.display_order || 0,
                        is_active: f.is_active !== false,
                      })
                    }}
                    className="text-xs font-bold px-2.5 py-1 bg-amber-100 rounded"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFaq(f.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === "blogs" && (
        <div className="space-y-4">
          <form onSubmit={handleSaveBlog} className="bg-white border rounded-xl p-4 space-y-3">
            <h3 className="font-extrabold text-sm">
              {editingBlogSlug ? "Edit Blog Article" : "Publish Blog Article"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Article Title"
                value={blogForm.title}
                onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm font-semibold"
              />
              <input
                placeholder="Slug (auto if blank)"
                value={blogForm.slug}
                onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                placeholder="Cover Image URL"
                value={blogForm.cover_image}
                onChange={(e) => setBlogForm({ ...blogForm, cover_image: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                placeholder="Tags (comma separated)"
                value={blogForm.tags}
                onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <input
              required
              placeholder="Short Excerpt"
              value={blogForm.excerpt}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={5}
              placeholder="Article HTML / Markdown Content"
              value={blogForm.content}
              onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-black text-[#ffd800] text-xs font-bold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" /> Save Blog
            </button>
          </form>

          <div className="space-y-2">
            {blogs.map((b) => (
              <div key={b.id} className="bg-white border rounded-xl p-3 flex justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{b.title}</div>
                  <div className="text-xs text-gray-500">/{b.slug}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlogSlug(b.slug)
                      setBlogForm({
                        title: b.title || "",
                        slug: b.slug || "",
                        excerpt: b.excerpt || "",
                        content: b.content || "",
                        cover_image: b.cover_image || "/placeholder.jpg",
                        tags: Array.isArray(b.tags) ? b.tags.join(", ") : "",
                        author: b.author || "Editorial Team",
                        seo_title: b.seo_title || "",
                        seo_description: b.seo_description || "",
                        is_published: b.is_published !== false,
                      })
                    }}
                    className="text-xs font-bold px-2.5 py-1 bg-amber-100 rounded"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBlog(b.slug)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === "pages" && (
        <form onSubmit={handleSavePage} className="bg-white border rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {PAGE_SLUGS.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelectedPageSlug(p.slug)}
                className={`px-3 py-1 rounded text-xs font-bold ${
                  selectedPageSlug === p.slug ? "bg-black text-[#ffd800]" : "bg-gray-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input
            value={pageForm.title}
            onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
            placeholder="Page Title"
            className="w-full border rounded-lg px-3 py-2 text-sm font-semibold"
          />
          <textarea
            rows={8}
            value={pageForm.content}
            onChange={(e) => setPageForm({ ...pageForm, content: e.target.value })}
            placeholder="Page HTML content..."
            className="w-full border rounded-lg px-3 py-2 text-sm font-mono"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 bg-black text-[#ffd800] text-xs font-bold px-4 py-2 rounded-lg"
          >
            <Save className="w-3.5 h-3.5" /> Save Page
          </button>
        </form>
      )}
    </div>
  )
}
