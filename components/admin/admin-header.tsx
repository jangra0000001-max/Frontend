"use client"

interface AdminHeaderProps {
  onLogout: () => void
  onToggleSidebar: () => void
}

export default function AdminHeader({ onLogout, onToggleSidebar }: AdminHeaderProps) {
  const currentTime = new Date().toLocaleString("en-IN")

  return (
    <header
      style={{
        backgroundColor: "#000",
        color: "#fbbf24",
        padding: "16px 24px",
        borderBottom: "3px solid #fbbf24",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={onToggleSidebar}
            style={{
              background: "none",
              border: "none",
              color: "#fbbf24",
              fontSize: "20px",
              cursor: "pointer",
              padding: "4px",
            }}
          >
            ☰
          </button>
          <h1 style={{ fontSize: "24px", fontWeight: "bold", margin: 0 }}>🎯 A7 SATTA ADMIN PANEL</h1>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div style={{ fontSize: "14px", color: "#fde68a" }}>📅 {currentTime}</div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                backgroundColor: "#16a34a",
                color: "#fff",
                padding: "4px 8px",
                borderRadius: "12px",
                fontSize: "12px",
                fontWeight: "bold",
              }}
            >
              🟢 ONLINE
            </div>

            <button
              onClick={onLogout}
              style={{
                backgroundColor: "#dc2626",
                color: "#fff",
                border: "none",
                padding: "8px 16px",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              🚪 LOGOUT
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
