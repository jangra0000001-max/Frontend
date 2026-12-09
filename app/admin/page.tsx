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
      <div className="min-h-screen bg-[#080a0e] flex items-center justify-center">
        <div className="text-[#ffd800] text-xs font-bold tracking-wide animate-pulse">
          Loading Admin Console...
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 overflow-x-clip">
      <SonnerToaster position="top-right" richColors />

      {/* Compact Sticky Top Bar */}
      <header className="bg-[#0b0d12] text-white border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-11 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-[#ffd800] text-black font-black text-[11px] px-2 py-0.5 rounded-md shadow-xs shrink-0">
              A7SATTA
            </span>
            <span className="font-bold text-xs sm:text-sm tracking-tight truncate">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/10 hover:bg-white/15 text-[#ffd800] px-2.5 py-1 rounded-full border border-white/10 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Portal</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-[11px] font-semibold bg-rose-600/90 hover:bg-rose-600 text-white px-2.5 py-1 rounded-full transition-colors"
            >
              <LogOut className="w-3 h-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Compact Segmented Pill Nav */}
        <div className="bg-white border-t border-b border-slate-200/90">
          <nav
            aria-label="Admin Sections"
            className="max-w-7xl mx-auto px-2.5 sm:px-6 py-1.5 flex items-center gap-1 overflow-x-auto"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? "bg-[#0b0d12] text-[#ffd800] shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span className="hidden md:inline">{tab.label}</span>
                  <span className="md:hidden">{tab.shortLabel}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-2.5 sm:px-6 py-3 sm:py-5 pb-12">
        {activeTab === "quick" && <AdminQuickResults />}
        {activeTab === "games" && <AdminGamesManager />}
        {activeTab === "khaiwals" && <AdminKhaiwalsManager />}
        {activeTab === "content" && <AdminSiteContent />}
        {activeTab === "bulk" && <AdminBulkChart />}
      </main>
    </div>
  )
}
