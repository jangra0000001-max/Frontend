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
  { id: "quick", label: "Quick Daily Result Entry", shortLabel: "Live Results", icon: Zap },
  { id: "games", label: "Games & Banners", shortLabel: "Games", icon: Gamepad2 },
  { id: "khaiwals", label: "Khaiwal Cards", shortLabel: "Khaiwals", icon: Crown },
  { id: "content", label: "Site Content & SEO", shortLabel: "Content", icon: Settings },
  { id: "bulk", label: "Historical Bulk Chart", shortLabel: "Bulk Chart", icon: CalendarDays },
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
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-[#ffd800] text-lg font-extrabold">Loading Admin Console...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 overflow-x-clip">
      <SonnerToaster position="top-right" richColors />

      <header className="bg-black text-white border-b-4 border-[#ffd800] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-14 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-[#ffd800] text-black font-black text-xs sm:text-sm px-2 sm:px-2.5 py-1 rounded shrink-0">
              A7SATTA
            </span>
            <span className="font-bold text-xs sm:text-base tracking-tight truncate">
              Admin Panel
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-bold bg-gray-800 hover:bg-gray-700 text-[#ffd800] px-2.5 sm:px-3 py-2 rounded-lg min-h-[36px]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Portal</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs font-bold bg-red-600 hover:bg-red-700 text-white px-2.5 sm:px-3 py-2 rounded-lg min-h-[36px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile-friendly wrapping/scrolling tab pills */}
        <nav
          aria-label="Admin Sections"
          className="max-w-7xl mx-auto px-3 sm:px-6 pb-2.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5"
        >
          {TABS.map((tab, idx) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            const spanLastOnMobile = idx === TABS.length - 1 ? "col-span-2 sm:col-span-1" : ""
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2 rounded-lg sm:rounded-full text-xs font-extrabold whitespace-nowrap transition-all min-h-[38px] ${spanLastOnMobile} ${
                  active
                    ? "bg-[#ffd800] text-black shadow"
                    : "bg-gray-900 text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.shortLabel}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-2.5 sm:px-6 py-4 sm:py-5 pb-10">
        {activeTab === "quick" && <AdminQuickResults />}
        {activeTab === "games" && <AdminGamesManager />}
        {activeTab === "khaiwals" && <AdminKhaiwalsManager />}
        {activeTab === "content" && <AdminSiteContent />}
        {activeTab === "bulk" && <AdminBulkChart />}
      </main>
    </div>
  )
}
