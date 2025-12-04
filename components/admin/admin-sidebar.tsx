"use client"

interface AdminSidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  isOpen: boolean
  onClose: () => void
}

export default function AdminSidebar({ activeTab, setActiveTab, isOpen, onClose }: AdminSidebarProps) {
  const menuItems = [
    { id: "results", label: "Manage Results", icon: "🎯" },
    { id: "highlights", label: "Highlight Tab", icon: "⭐" },
    { id: "result-sections", label: "Result Sections", icon: "📊" },
    { id: "game-times", label: "Location Times", icon: "⏰" },
    { id: "social", label: "Social Media", icon: "📱" },
    { id: "schedules", label: "Schedules", icon: "📅" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ]

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            zIndex: 40,
            display: "block",
          }}
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: "fixed",
          top: "73px",
          left: isOpen ? "0" : "-280px",
          width: "280px",
          height: "calc(100vh - 73px)",
          backgroundColor: "#fff",
          borderRight: "3px solid #fbbf24",
          transition: "left 0.3s ease",
          zIndex: 50,
          overflowY: "auto",
        }}
      >
        <div style={{ padding: "24px" }}>
          <h2
            style={{
              fontSize: "18px",
              fontWeight: "bold",
              color: "#000",
              marginBottom: "24px",
              textAlign: "center",
            }}
          >
            🎮 ADMIN MENU
          </h2>

          <nav>
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  onClose()
                }}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  marginBottom: "8px",
                  backgroundColor: activeTab === item.id ? "#fbbf24" : "transparent",
                  color: activeTab === item.id ? "#000" : "#374151",
                  border: "2px solid",
                  borderColor: activeTab === item.id ? "#fbbf24" : "#e5e7eb",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== item.id) {
                    const target = e.target as HTMLButtonElement
                    target.style.backgroundColor = "#f3f4f6"
                    target.style.borderColor = "#fbbf24"
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== item.id) {
                    const target = e.target as HTMLButtonElement
                    target.style.backgroundColor = "transparent"
                    target.style.borderColor = "#e5e7eb"
                  }
                }}
              >
                <span style={{ fontSize: "20px" }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          {/* Quick Stats */}
          <div
            style={{
              marginTop: "32px",
              padding: "16px",
              backgroundColor: "#f8fafc",
              borderRadius: "8px",
              border: "2px solid #e5e7eb",
            }}
          >
            <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#374151", marginBottom: "12px" }}>
              📈 Quick Stats
            </h3>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>
              <div style={{ marginBottom: "4px" }}>🎯 Active Games: 8</div>
              <div style={{ marginBottom: "4px" }}>📊 Total Results: 24</div>
              <div style={{ marginBottom: "4px" }}>⏰ Next Result: 11:40 PM</div>
              <div>🔄 Last Update: 2 min ago</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
