"use client"

import { useState, useEffect } from "react"

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    siteName: "A7 Satta King",
    siteDescription: "Fastest Satta King Results",
    companyTagline: "---मोती सट्टा कंपनी का No 1 खाईवाल---",
    maintenanceMode: false,
    allowRegistration: true,
    maxBetAmount: "10000",
    minBetAmount: "10",
    supportEmail: "support@a7satta.com",
    supportPhone: "+91 XXXXX XXXXX",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Fetch settings from API on mount
  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/settings')
      const result = await response.json()
      if (result.success && result.data) {
        setSettings({
          siteName: result.data.siteName || "A7 Satta King",
          siteDescription: result.data.siteDescription || "Fastest Satta King Results",
          companyTagline: result.data.companyTagline || "---मोती सट्टा कंपनी का No 1 खाईवाल---",
          maintenanceMode: result.data.maintenanceMode || false,
          allowRegistration: result.data.allowRegistration !== undefined ? result.data.allowRegistration : true,
          maxBetAmount: result.data.maxBetAmount || "10000",
          minBetAmount: result.data.minBetAmount || "10",
          supportEmail: result.data.contactEmail || "support@a7satta.com",
          supportPhone: result.data.contactPhone || "+91 XXXXX XXXXX",
        })
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: settings.siteName,
          siteDescription: settings.siteDescription,
          companyTagline: settings.companyTagline,
          contactEmail: settings.supportEmail,
          contactPhone: settings.supportPhone,
          maintenanceMode: settings.maintenanceMode,
          allowRegistration: settings.allowRegistration,
          minBetAmount: settings.minBetAmount,
          maxBetAmount: settings.maxBetAmount,
        })
      })
      const result = await response.json()
      if (result.success) {
        alert("✅ Settings saved successfully!")
        // Refresh settings from database to ensure sync
        await fetchSettings()
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('❌ Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setSettings({
      ...settings,
      [field]: value,
    })
  }

  if (loading) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <div style={{ fontSize: "16px", fontWeight: "bold" }}>Loading settings...</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>⚙️ System Settings</h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Configure your Satta King platform settings and preferences.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }}>
        {/* General Settings */}
        <div
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "12px",
            border: "2px solid #e5e7eb",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
            🌐 General Settings
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Site Name
              </label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => handleInputChange("siteName", e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Site Description
              </label>
              <input
                type="text"
                value={settings.siteDescription}
                onChange={(e) => handleInputChange("siteDescription", e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Company Tagline (सीधे सट्टा कंपनी का No 1 खाईवाल)
              </label>
              <input
                type="text"
                value={settings.companyTagline}
                onChange={(e) => handleInputChange("companyTagline", e.target.value)}
                placeholder="---मोती सट्टा कंपनी का No 1 खाईवाल---"
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
              <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
                This text appears on schedule cards
              </p>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => handleInputChange("supportEmail", e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Support Phone
              </label>
              <input
                type="text"
                value={settings.supportPhone}
                onChange={(e) => handleInputChange("supportPhone", e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
            </div>
          </div>
        </div>

        {/* Game Settings */}
        <div
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "12px",
            border: "2px solid #e5e7eb",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
            🎮 Game Settings
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Minimum Bet Amount (₹)
              </label>
              <input
                type="number"
                value={settings.minBetAmount}
                onChange={(e) => handleInputChange("minBetAmount", e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  marginBottom: "4px",
                }}
              >
                Maximum Bet Amount (₹)
              </label>
              <input
                type="number"
                value={settings.maxBetAmount}
                onChange={(e) => handleInputChange("maxBetAmount", e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
            </div>
          </div>
        </div>

        {/* System Controls */}
        <div
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "12px",
            border: "2px solid #e5e7eb",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
            🔧 System Controls
          </h2>

          <div style={{ display: "grid", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px",
                backgroundColor: "#f8fafc",
                borderRadius: "8px",
              }}
            >
              <div>
                <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#000", margin: 0 }}>Maintenance Mode</h3>
                <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                  Enable to put the site in maintenance mode
                </p>
              </div>
              <label style={{ position: "relative", display: "inline-block", width: "60px", height: "34px" }}>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => handleInputChange("maintenanceMode", e.target.checked)}
                  style={{ opacity: 0, width: 0, height: 0 }}
                />
                <span
                  style={{
                    position: "absolute",
                    cursor: "pointer",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: settings.maintenanceMode ? "#16a34a" : "#ccc",
                    transition: "0.4s",
                    borderRadius: "34px",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      content: "",
                      height: "26px",
                      width: "26px",
                      left: settings.maintenanceMode ? "30px" : "4px",
                      bottom: "4px",
                      backgroundColor: "white",
                      transition: "0.4s",
                      borderRadius: "50%",
                    }}
                  />
                </span>
              </label>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px",
                backgroundColor: "#f8fafc",
                borderRadius: "8px",
              }}
            >
              <div>
                <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#000", margin: 0 }}>Allow Registration</h3>
                <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                  Allow new users to register on the platform
                </p>
              </div>
              <label style={{ position: "relative", display: "inline-block", width: "60px", height: "34px" }}>
                <input
                  type="checkbox"
                  checked={settings.allowRegistration}
                  onChange={(e) => handleInputChange("allowRegistration", e.target.checked)}
                  style={{ opacity: 0, width: 0, height: 0 }}
                />
                <span
                  style={{
                    position: "absolute",
                    cursor: "pointer",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: settings.allowRegistration ? "#16a34a" : "#ccc",
                    transition: "0.4s",
                    borderRadius: "34px",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      content: "",
                      height: "26px",
                      width: "26px",
                      left: settings.allowRegistration ? "30px" : "4px",
                      bottom: "4px",
                      backgroundColor: "white",
                      transition: "0.4s",
                      borderRadius: "50%",
                    }}
                  />
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div style={{ textAlign: "center" }}>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              backgroundColor: saving ? "#9ca3af" : "#16a34a",
              color: "#fff",
              padding: "12px 32px",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            }}
          >
            {saving ? "⏳ Saving..." : "💾 Save All Settings"}
          </button>
        </div>
      </div>
    </div>
  )
}
