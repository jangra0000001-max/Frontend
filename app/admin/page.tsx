"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Toaster as SonnerToaster } from "sonner"
import Link from "next/link"
import AdminQuickResults from "@/components/admin/admin-quick-results"
import AdminGamesManager from "@/components/admin/admin-games-manager"
import AdminKhaiwalsManager from "@/components/admin/admin-khaiwals-manager"
import AdminSiteContent from "@/components/admin/admin-site-content"
import AdminBulkChart from "@/components/admin/admin-bulk-chart"
import {
  CalendarDays,
  Crown,
  ExternalLink,
  Gamepad2,
  LogOut,
  Settings,
  Zap,
} from "lucide-react"

type AdminTab = "quick" | "games" | "khaiwals" | "content" | "bulk"

const TABS: { id: AdminTab; label: string; shortLabel: string; icon: any }[] = [
  { id: "quick", label: "Quick Results", shortLabel: "Results", icon: Zap },
  { id: "games", label: "Games & Banners", shortLabel: "Games", icon: Gamepad2 },
  { id: "khaiwals", label: "Khaiwal Cards", shortLabel: "Khaiwals", icon: Crown },
  { id: "content", label: "Content & SEO", shortLabel: "Content", icon: Settings },
  { id: "bulk", label: "Bulk Chart Editor", shortLabel: "Chart", icon: CalendarDays },
]

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState<AdminTab>("quick")
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("satta_auth_token")
    if (!token) {
      router.push("/login")
    } else {
      setIsAuthenticated(true)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("satta_auth_token")
    localStorage.removeItem("satta_user")
    router.push("/login")
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-amber-50/40 to-sky-50/40 flex items-center justify-center">
        <div className="bg-white/75 backdrop-blur-xl border border-white/80 shadow-lg rounded-full px-5 py-2.5 text-slate-800 text-xs font-bold tracking-wide animate-pulse">
          Loading Admin Console...
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-[#eef2f7] via-[#f8f9fc] to-[#fff8e6] text-slate-900 overflow-x-clip">
      {/* Subtle Apple-style ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_rgba(255,216,0,0.18),transparent_65%)]"
      />

      <SonnerToaster position="top-right" richColors />

      {/* Apple Frosted Glass Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-2xl border-b border-white/80 shadow-[0_4px_24px_rgba(15,23,42,0.05)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-slate-900 text-[#ffd800] font-black text-[11px] px-2.5 py-1 rounded-full shadow-xs shrink-0 tracking-wide">
              A7SATTA
            </span>
            <span className="font-bold text-xs sm:text-sm text-slate-800 tracking-tight truncate">
              Control Center
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-bold bg-white/85 hover:bg-white text-slate-800 px-3 py-1.5 rounded-full border border-slate-200/90 shadow-2xs active:scale-95 transition-all duration-150"
            >
              <ExternalLink className="w-3 h-3 text-slate-600" />
              <span>Portal</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-500/90 hover:bg-rose-600 text-white px-3 py-1.5 rounded-full shadow-2xs active:scale-95 transition-all duration-150"
            >
              <LogOut className="w-3 h-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Apple Segmented Glass Pill Bar */}
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 pb-2">
          <nav
            aria-label="Admin Sections"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto bg-slate-200/65 backdrop-blur-md p-1 rounded-full border border-white/60 shadow-inner"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all duration-200 ease-out active:scale-95 shrink-0 ${
                    active
                      ? "bg-white text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.10)]"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? "text-amber-500" : "text-slate-500"
                    }`}
                  />
                  <span className="hidden md:inline">{tab.label}</span>
                  <span className="md:hidden">{tab.shortLabel}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-2.5 sm:px-6 py-3.5 sm:py-5 pb-14">
        {activeTab === "quick" && <AdminQuickResults />}
        {activeTab === "games" && <AdminGamesManager />}
        {activeTab === "khaiwals" && <AdminKhaiwalsManager />}
        {activeTab === "content" && <AdminSiteContent />}
        {activeTab === "bulk" && <AdminBulkChart />}
      </main>
    </div>
  )
}
