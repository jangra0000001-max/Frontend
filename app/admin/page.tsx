"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Toaster as SonnerToaster } from "sonner"
import AdminHeader from "@/components/admin/admin-header"
import AdminSidebar from "@/components/admin/admin-sidebar"
import AdminResults from "@/components/admin/admin-results"
import AdminHighlights from "@/components/admin/admin-highlights"
import AdminResultSections from "@/components/admin/admin-result-sections"
import AdminGameTimes from "@/components/admin/admin-game-times"
import AdminSocial from "@/components/admin/admin-social"
import AdminSettings from "@/components/admin/admin-settings"
import AdminSchedules from "@/components/admin/admin-schedules"

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState("results")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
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
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ color: "#fbbf24", fontSize: "18px" }}>🔄 Loading...</div>
      </div>
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case "results":
        return <AdminResults />
      case "highlights":
        return <AdminHighlights />
      case "result-sections":
        return <AdminResultSections />
      case "game-times":
        return <AdminGameTimes />
      case "social":
        return <AdminSocial />
      case "schedules":
        return <AdminSchedules />
      case "settings":
        return <AdminSettings />
      default:
        return <AdminResults />
    }
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      <SonnerToaster position="top-right" richColors />
      <AdminHeader onLogout={handleLogout} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div style={{ display: "flex" }}>
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main
          style={{
            flex: 1,
            padding: "24px",
            marginLeft: sidebarOpen ? "0" : "0",
            transition: "margin-left 0.3s ease",
          }}
        >
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
