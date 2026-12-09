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
  { id: "quick", label: "Quick Daily Result Entry", shortLabel: "Live Console", icon: Zap },
  { id: "games", label: "Games & Banners", shortLabel: "Games", icon: Gamepad2 },
  { id: "khaiwals", label: "Khaiwal Cards", shortLabel: "Khaiwals", icon: Crown },
  { id: "content", label: "Site Content, Contact & SEO", shortLabel: "Site Content", icon: Settings },
  { id: "bulk", label: "Historical Chart Bulk Editor", shortLabel: "Bulk Chart", icon: CalendarDays },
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
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <SonnerToaster position="top-right" richColors />

      <header className="bg-black text-white border-b-4 border-[#ffd800] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#ffd800] text-black font-black text-xs sm:text-sm px-2.5 py-1 rounded">
              A7SATTA
            </span>
            <span className="font-bold text-sm sm:text-base tracking-tight">
              Admin Control Panel
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-bold bg-gray-800 hover:bg-gray-700 text-[#ffd800] px-3 py-1.5 rounded-lg"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Portal
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs font-bold bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto px-3 sm:px-6 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition-all ${
                  active
                    ? "bg-[#ffd800] text-black shadow"
                    : "bg-gray-900 text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-5">
        {activeTab === "quick" && <AdminQuickResults />}
        {activeTab === "games" && <AdminGamesManager />}
        {activeTab === "khaiwals" && <AdminKhaiwalsManager />}
        {activeTab === "content" && <AdminSiteContent />}
        {activeTab === "bulk" && <AdminBulkChart />}
      </main>
    </div>
  )
}
