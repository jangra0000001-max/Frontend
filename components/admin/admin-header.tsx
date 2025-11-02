"use client"

interface AdminHeaderProps {
  onLogout: () => void
  onToggleSidebar: () => void
}

export default function AdminHeader({ onLogout, onToggleSidebar }: AdminHeaderProps) {
  const currentTime = new Date().toLocaleString("en-IN")

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @media (max-width: 768px) {
            .admin-header-title {
              font-size: 16px !important;
            }
            .admin-header-time {
              display: none !important;
            }
            .admin-header-buttons {
              gap: 8px !important;
            }
            .admin-online-btn {
              padding: 4px 6px !important;
              font-size: 10px !important;
            }
            .admin-logout-btn {
              padding: 6px 10px !important;
              font-size: 12px !important;
            }
          }
          @media (max-width: 480px) {
            .admin-header-container {
              flex-wrap: wrap !important;
              gap: 8px !important;
            }
            .admin-header-title {
              font-size: 14px !important;
            }
            .admin-header-right {
              width: 100% !important;
              justify-content: space-between !important;
            }
          }
        `
      }} />
      <header
        style={{
          backgroundColor: "#000",
          color: "#fbbf24",
          padding: "12px 16px",
          borderBottom: "3px solid #fbbf24",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div className="admin-header-container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: "1 1 auto", minWidth: "200px" }}>
            <button
              onClick={onToggleSidebar}
              style={{
                background: "none",
                border: "none",
                color: "#fbbf24",
                fontSize: "20px",
                cursor: "pointer",
                padding: "4px",
                flexShrink: 0,
              }}
            >
              ☰
            </button>
            <h1 className="admin-header-title" style={{ fontSize: "20px", fontWeight: "bold", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              🎯 A7 SATTA ADMIN PANEL
            </h1>
          </div>

          <div className="admin-header-right" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", flexShrink: 0 }}>
            <div className="admin-header-time" style={{ fontSize: "12px", color: "#fde68a", whiteSpace: "nowrap" }}>
              📅 {currentTime}
            </div>

            <div className="admin-header-buttons" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <div
                className="admin-online-btn"
                style={{
                  backgroundColor: "#16a34a",
                  color: "#fff",
                  padding: "4px 8px",
                  borderRadius: "12px",
                  fontSize: "11px",
                  fontWeight: "bold",
                  whiteSpace: "nowrap",
                }}
              >
                🟢 ONLINE
              </div>

              <button
                onClick={onLogout}
                className="admin-logout-btn"
                style={{
                  backgroundColor: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                🚪 LOGOUT
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
