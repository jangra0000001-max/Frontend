"use client"

import type React from "react"
import { useState, useEffect } from "react"

export default function AdminSocial() {
  const [newSocial, setNewSocial] = useState({
    platform: "WhatsApp",
    name: "",
    link: "",
    description: "",
    isActive: true,
  })

  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [editForm, setEditForm] = useState({
    platform: "",
    name: "",
    link: "",
    description: "",
    isActive: true,
  })

  const [socialLinks, setSocialLinks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch social links from API on mount
  useEffect(() => {
    fetchSocialLinks()
  }, [])

  const fetchSocialLinks = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/social')
      const result = await response.json()
      if (result.success) {
        setSocialLinks(result.data)
      }
    } catch (error) {
      console.error('Error fetching social links:', error)
      alert('Failed to fetch social links')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSocial.name || !newSocial.link || !newSocial.description) {
      alert("❌ Please fill in all required fields!")
      return
    }

    try {
      setSaving(true)
      const response = await fetch('/api/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: newSocial.platform,
          name: newSocial.name,
          link: newSocial.link,
          description: newSocial.description,
          isActive: newSocial.isActive,
        })
      })

      const result = await response.json()
      if (result.success) {
        setNewSocial({ platform: "WhatsApp", name: "", link: "", description: "", isActive: true })
        alert("✅ Social link added successfully!")
        // Refresh the list
        await fetchSocialLinks()
      } else {
        alert(`❌ Error: ${result.error || 'Failed to add social link'}`)
      }
    } catch (error) {
      console.error('Error adding social link:', error)
      alert('❌ Failed to add social link')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (id: string) => {
    const social = socialLinks.find(s => s._id === id || s.id === id)
    if (social) {
      setEditingId(id)
      setEditForm({
        platform: social.platform || "",
        name: social.name || "",
        link: social.link || "",
        description: social.description || "",
        isActive: social.isActive !== undefined ? social.isActive : true,
      })
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingId || !editForm.name || !editForm.link || !editForm.description) {
      alert("❌ Please fill in all required fields!")
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`/api/social/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: editForm.platform,
          name: editForm.name,
          link: editForm.link,
          description: editForm.description,
          isActive: editForm.isActive,
        })
      })

      const result = await response.json()
      if (result.success) {
        setEditingId(null)
        setEditForm({ platform: "", name: "", link: "", description: "", isActive: true })
        alert("✅ Social link updated successfully!")
        // Refresh the list
        await fetchSocialLinks()
      } else {
        alert(`❌ Error: ${result.error || 'Failed to update social link'}`)
      }
    } catch (error) {
      console.error('Error updating social link:', error)
      alert('❌ Failed to update social link')
    } finally {
      setSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditForm({ platform: "", name: "", link: "", description: "", isActive: true })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this social link?")) {
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`/api/social/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()
      if (result.success) {
        alert("🗑️ Social link deleted successfully!")
        // Refresh the list
        await fetchSocialLinks()
      } else {
        alert(`❌ Error: ${result.error || 'Failed to delete social link'}`)
      }
    } catch (error) {
      console.error('Error deleting social link:', error)
      alert('❌ Failed to delete social link')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (id: string) => {
    try {
      setSaving(true)
      const response = await fetch(`/api/social/${id}`, {
        method: 'PATCH',
      })

      const result = await response.json()
      if (result.success) {
        // Refresh the list to get updated status
        await fetchSocialLinks()
      } else {
        alert(`❌ Error: ${result.error || 'Failed to toggle status'}`)
      }
    } catch (error) {
      console.error('Error toggling social link status:', error)
      alert('❌ Failed to toggle status')
    } finally {
      setSaving(false)
    }
  }

  const platformOptions = ["WhatsApp", "Telegram", "Instagram", "Facebook", "Twitter", "YouTube"]

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>
          📱 Manage Social Media Links
        </h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Add and manage WhatsApp groups, Telegram channels, and other social media links for your users.
        </p>
      </div>

      {/* Add New Social Link Form */}
      <div
        className="admin-form-container"
        style={{
          backgroundColor: "#fff",
          padding: "24px",
          borderRadius: "12px",
          border: "3px solid #FFD700",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          marginBottom: "32px",
        }}
      >
        <style dangerouslySetInnerHTML={{
          __html: `
            @media (max-width: 768px) {
              .admin-social-form-grid {
                grid-template-columns: 1fr !important;
              }
            }
            @media (max-width: 480px) {
              .admin-social-form-grid {
                grid-template-columns: 1fr !important;
                gap: 12px !important;
              }
              .admin-form-container {
                padding: 16px !important;
              }
            }
            @media (max-width: 768px) {
              .admin-social-table {
                display: none !important;
              }
              .admin-social-mobile-view {
                display: block !important;
              }
            }
            @media (min-width: 769px) {
              .admin-social-table {
                display: block !important;
              }
              .admin-social-mobile-view {
                display: none !important;
              }
            }
          `
        }} />
        <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>➕ Add New Social Link</h2>

        <form onSubmit={handleSubmit}>
          <div
            className="admin-social-form-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "16px",
              marginBottom: "16px",
            }}
          >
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
                Platform
              </label>
              <select
                value={newSocial.platform}
                onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                {platformOptions.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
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
                Link Name
              </label>
              <input
                type="text"
                value={newSocial.name}
                onChange={(e) => setNewSocial({ ...newSocial, name: e.target.value })}
                placeholder="e.g., Official WhatsApp Group"
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
                required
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
                Link URL
              </label>
              <input
                type="url"
                value={newSocial.link}
                onChange={(e) => setNewSocial({ ...newSocial, link: e.target.value })}
                placeholder="https://wa.me/919876543210"
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
                required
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
                Description
              </label>
              <input
                type="text"
                value={newSocial.description}
                onChange={(e) => setNewSocial({ ...newSocial, description: e.target.value })}
                placeholder="Brief description of this link"
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
                required
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                id="isActive"
                checked={newSocial.isActive}
                onChange={(e) => setNewSocial({ ...newSocial, isActive: e.target.checked })}
                style={{ transform: "scale(1.2)" }}
              />
              <label
                htmlFor="isActive"
                style={{
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                Active
              </label>
            </div>

            <div style={{ display: "flex", alignItems: "end" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  width: "100%",
                  backgroundColor: saving ? "#666" : "#000",
                  color: "#FFD700",
                  padding: "10px 16px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "⏳ Saving..." : "✅ Add Social Link"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Social Links Table */}
      <div
        style={{
          backgroundColor: "#fff",
          padding: "24px",
          borderRadius: "12px",
          border: "3px solid #FFD700",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
          📱 All Social Media Links
        </h2>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", fontSize: "16px", fontWeight: "bold" }}>
            ⏳ Loading social links...
          </div>
        ) : socialLinks.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", fontSize: "16px", fontWeight: "bold", color: "#666" }}>
            📭 No social links found. Add your first social link above!
          </div>
        ) : (
        <>
        {/* Mobile Card View */}
        <div className="admin-social-mobile-view" style={{ display: "none" }}>
          <div style={{ display: "grid", gap: "16px" }}>
            {socialLinks.map((social, index) => {
              const socialId = social._id || social.id
              return (
                <div
                  key={socialId}
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "2px solid #FFD700",
                    borderRadius: "12px",
                    padding: "16px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <span style={{ fontSize: "20px" }}>
                          {social.platform === "WhatsApp" ? "📱" : 
                           social.platform === "Telegram" ? "✈️" : 
                           social.platform === "Instagram" ? "📷" : 
                           social.platform === "Facebook" ? "👥" : 
                           social.platform === "Twitter" ? "🐦" : 
                           social.platform === "YouTube" ? "📺" : "🔗"}
                        </span>
                        <h3 style={{ fontSize: "18px", fontWeight: "bold", color: "#000", margin: 0 }}>
                          {social.platform} - {social.name}
                        </h3>
                      </div>
                      <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                        {social.description}
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleStatus(socialId)}
                      disabled={saving}
                      style={{
                        backgroundColor: social.isActive ? "#00FF00" : "#FF0000",
                        color: "#000",
                        padding: "4px 12px",
                        borderRadius: "12px",
                        fontSize: "11px",
                        fontWeight: "bold",
                        border: "none",
                        cursor: saving ? "not-allowed" : "pointer",
                        opacity: saving ? 0.6 : 1,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {social.isActive ? "✅ Active" : "❌ Inactive"}
                    </button>
                  </div>

                  <div style={{ 
                    padding: "12px",
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    marginBottom: "12px",
                    border: "1px solid #e5e7eb",
                  }}>
                    <div style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>Link:</div>
                    <a
                      href={social.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "#007BFF",
                        textDecoration: "none",
                        fontSize: "14px",
                        wordBreak: "break-all",
                        display: "block",
                      }}
                    >
                      {social.link}
                    </a>
                  </div>

                  <div style={{ display: "flex", gap: "8px", justifyContent: "stretch" }}>
                    <button
                      onClick={() => handleEdit(socialId)}
                      disabled={saving}
                      style={{
                        flex: 1,
                        backgroundColor: "#007BFF",
                        color: "#FFF",
                        border: "none",
                        padding: "12px",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "bold",
                        cursor: saving ? "not-allowed" : "pointer",
                        opacity: saving ? 0.6 : 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(socialId)}
                      disabled={saving}
                      style={{
                        flex: 1,
                        backgroundColor: "#FF0000",
                        color: "#FFF",
                        border: "none",
                        padding: "12px",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "bold",
                        cursor: saving ? "not-allowed" : "pointer",
                        opacity: saving ? 0.6 : 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="admin-social-table" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
            <thead>
              <tr style={{ backgroundColor: "#FFD700" }}>
                <th
                  style={{
                    padding: "12px",
                    textAlign: "left",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  Platform
                </th>
                <th
                  style={{
                    padding: "12px",
                    textAlign: "left",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  Name
                </th>
                <th
                  style={{
                    padding: "12px",
                    textAlign: "left",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  Link
                </th>
                <th
                  style={{
                    padding: "12px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: "12px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {socialLinks.map((social, index) => {
                const socialId = social._id || social.id
                return (
                <tr key={socialId} style={{ backgroundColor: index % 2 === 0 ? "#FFF" : "#F9F9F9" }}>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      fontWeight: "bold",
                      fontSize: "16px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "20px" }}>
                        {social.platform === "WhatsApp" ? "📱" : 
                         social.platform === "Telegram" ? "✈️" : 
                         social.platform === "Instagram" ? "📷" : 
                         social.platform === "Facebook" ? "👥" : 
                         social.platform === "Twitter" ? "🐦" : 
                         social.platform === "YouTube" ? "📺" : "🔗"}
                      </span>
                      {social.platform}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      fontWeight: "bold",
                    }}
                  >
                    {social.name}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      maxWidth: "300px",
                      wordBreak: "break-all",
                    }}
                  >
                    <a
                      href={social.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "#007BFF",
                        textDecoration: "none",
                        fontSize: "14px",
                      }}
                    >
                      {social.link}
                    </a>
                    <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
                      {social.description}
                    </div>
                  </td>
                  <td style={{ padding: "12px", border: "1px solid #000", textAlign: "center" }}>
                    <button
                      onClick={() => handleToggleStatus(socialId)}
                      disabled={saving}
                      style={{
                        backgroundColor: social.isActive ? "#00FF00" : "#FF0000",
                        color: "#000",
                        padding: "4px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        border: "none",
                        cursor: saving ? "not-allowed" : "pointer",
                        opacity: saving ? 0.6 : 1,
                      }}
                    >
                      {social.isActive ? "✅ Active" : "❌ Inactive"}
                    </button>
                  </td>
                  <td style={{ padding: "12px", border: "1px solid #000", textAlign: "center" }}>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                      <button
                        onClick={() => handleEdit(socialId)}
                        disabled={saving}
                        style={{
                          backgroundColor: "#007BFF",
                          color: "#FFF",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          cursor: saving ? "not-allowed" : "pointer",
                          opacity: saving ? 0.6 : 1,
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(socialId)}
                        disabled={saving}
                        style={{
                          backgroundColor: "#FF0000",
                          color: "#FFF",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          cursor: saving ? "not-allowed" : "pointer",
                          opacity: saving ? 0.6 : 1,
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
        </>
        )}
      </div>

      {/* Refresh Button - Fixed Bottom Right */}
      <button
        onClick={fetchSocialLinks}
        disabled={loading || saving}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          backgroundColor: loading || saving ? "#666" : "#FFD700",
          color: "#000",
          border: "3px solid #000",
          borderRadius: "50%",
          width: "64px",
          height: "64px",
          fontSize: "28px",
          fontWeight: "bold",
          cursor: loading || saving ? "not-allowed" : "pointer",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999,
          transition: "all 0.3s ease",
          opacity: loading || saving ? 0.6 : 1,
        }}
        onMouseEnter={(e) => {
          if (!loading && !saving) {
            e.currentTarget.style.transform = "scale(1.1)"
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.4)"
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)"
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)"
        }}
        title="Refresh Social Links"
      >
        {loading ? "⏳" : "🔄"}
      </button>

      {/* Edit Form Modal */}
      {editingId && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "32px",
              borderRadius: "12px",
              border: "3px solid #FFD700",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: "#000", marginBottom: "24px" }}>
              ✏️ Edit Social Link
            </h2>

            <form onSubmit={handleUpdate}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "16px",
                  marginBottom: "24px",
                }}
              >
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
                    Platform
                  </label>
                  <select
                    value={editForm.platform}
                    onChange={(e) => setEditForm({ ...editForm, platform: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "2px solid #FFD700",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {platformOptions.map((platform) => (
                      <option key={platform} value={platform}>
                        {platform}
                      </option>
                    ))}
                  </select>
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
                    Link Name
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="e.g., Official WhatsApp Group"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "2px solid #FFD700",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                    required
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
                    Link URL
                  </label>
                  <input
                    type="url"
                    value={editForm.link}
                    onChange={(e) => setEditForm({ ...editForm, link: e.target.value })}
                    placeholder="https://wa.me/919876543210"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "2px solid #FFD700",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                    required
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
                    Description
                  </label>
                  <input
                    type="text"
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Brief description of this link"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "2px solid #FFD700",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                    required
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <input
                    type="checkbox"
                    id="editIsActive"
                    checked={editForm.isActive}
                    onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                    style={{ transform: "scale(1.2)" }}
                  />
                  <label
                    htmlFor="editIsActive"
                    style={{
                      fontSize: "14px",
                      fontWeight: "bold",
                      color: "#374151",
                      cursor: "pointer",
                    }}
                  >
                    Active
                  </label>
                </div>
              </div>

              <div style={{ display: "flex", gap: "16px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={{
                    backgroundColor: "#6B7280",
                    color: "#FFF",
                    padding: "10px 20px",
                    border: "2px solid #6B7280",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ❌ Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: saving ? "#666" : "#000",
                    color: "#FFD700",
                    padding: "10px 20px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  {saving ? "⏳ Updating..." : "✅ Update Social Link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
