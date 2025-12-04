"use client"

import { useState, useEffect } from "react"

interface Result {
  _id: string
  id?: string
  game: string
  yesterdayResult: string
  todayResult: string
  time: string
  date: string
  status: string
}

export default function AdminResultSections() {
  const [allResults, setAllResults] = useState<Result[]>([])
  const [part1Results, setPart1Results] = useState<Result[]>([])
  const [part2Results, setPart2Results] = useState<Result[]>([])
  const [activeTab, setActiveTab] = useState<'part1' | 'part2'>('part1')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchAllResults()
    fetchSections()
  }, [])

  const fetchAllResults = async () => {
    try {
      const response = await fetch('/api/results')
      const result = await response.json()
      if (result.success) {
        setAllResults(result.data)
      }
    } catch (error) {
      console.error('Error fetching results:', error)
      alert('Failed to fetch results')
    }
  }

  const fetchSections = async () => {
    try {
      setLoading(true)
      // Get auth token for admin access
      const token = localStorage.getItem('satta_auth_token')
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      
      const response = await fetch('/api/result-sections', { headers })
      const result = await response.json()
      if (result.success) {
        setPart1Results(result.data.part1Results || [])
        setPart2Results(result.data.part2Results || [])
      }
    } catch (error) {
      console.error('Error fetching sections:', error)
      alert('Failed to fetch sections')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (part: 'part1' | 'part2') => {
    const selectedResults = part === 'part1' ? part1Results : part2Results
    const resultIds = selectedResults.map(r => r._id || r.id).filter(Boolean)

    try {
      setSaving(true)
      // Get auth token for admin access
      const token = localStorage.getItem('satta_auth_token')
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      
      const response = await fetch('/api/result-sections', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          part,
          resultIds
        })
      })
      const result = await response.json()
      if (result.success) {
        alert(`✅ ${part === 'part1' ? 'Part 1' : 'Part 2'} saved successfully!`)
        fetchSections()
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Error saving section:', error)
      alert('❌ Failed to save section')
    } finally {
      setSaving(false)
    }
  }

  const handleAddResult = (part: 'part1' | 'part2', resultId: string) => {
    const result = allResults.find(r => (r._id || r.id) === resultId)
    if (!result) return

    const currentList = part === 'part1' ? part1Results : part2Results
    // Check if already added
    if (currentList.some(r => (r._id || r.id) === resultId)) {
      alert('This result is already in the list')
      return
    }

    if (part === 'part1') {
      setPart1Results([...part1Results, result])
    } else {
      setPart2Results([...part2Results, result])
    }
  }

  const handleRemoveResult = (part: 'part1' | 'part2', index: number) => {
    if (part === 'part1') {
      setPart1Results(part1Results.filter((_, i) => i !== index))
    } else {
      setPart2Results(part2Results.filter((_, i) => i !== index))
    }
  }

  const handleMoveUp = (part: 'part1' | 'part2', index: number) => {
    if (index === 0) return
    const currentList = part === 'part1' ? part1Results : part2Results
    const newList = [...currentList]
    ;[newList[index - 1], newList[index]] = [newList[index], newList[index - 1]]
    
    if (part === 'part1') {
      setPart1Results(newList)
    } else {
      setPart2Results(newList)
    }
  }

  const handleMoveDown = (part: 'part1' | 'part2', index: number) => {
    const currentList = part === 'part1' ? part1Results : part2Results
    if (index === currentList.length - 1) return
    const newList = [...currentList]
    ;[newList[index], newList[index + 1]] = [newList[index + 1], newList[index]]
    
    if (part === 'part1') {
      setPart1Results(newList)
    } else {
      setPart2Results(newList)
    }
  }

  const availableResults = (part: 'part1' | 'part2') => {
    const currentIds = (part === 'part1' ? part1Results : part2Results)
      .map(r => r._id || r.id)
      .filter(Boolean)
    return allResults.filter(r => !currentIds.includes(r._id || r.id))
  }

  if (loading) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <div style={{ fontSize: "16px", fontWeight: "bold" }}>Loading sections...</div>
      </div>
    )
  }

  return (
    <div>
      <style dangerouslySetInnerHTML={{
        __html: `
          @media (max-width: 768px) {
            .admin-result-tabs {
              flex-wrap: wrap !important;
              gap: 4px !important;
            }
            .admin-result-tab-btn {
              flex: 1 1 45% !important;
              padding: 10px 12px !important;
              font-size: 14px !important;
            }
            .admin-result-grid {
              grid-template-columns: 1fr 2fr !important;
              gap: 12px !important;
              font-size: 12px !important;
            }
            .admin-result-actions {
              flex-direction: column !important;
              gap: 6px !important;
              margin-left: 0 !important;
              margin-top: 12px !important;
              width: 100% !important;
            }
            .admin-result-actions button {
              width: 100% !important;
            }
            .admin-form-container {
              padding: 16px !important;
            }
          }
          @media (max-width: 480px) {
            .admin-result-grid {
              grid-template-columns: 1fr !important;
              gap: 8px !important;
            }
            .admin-result-item {
              flex-direction: column !important;
              align-items: flex-start !important;
            }
          }
        `
      }} />
      <div className="admin-form-container" style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>
          📊 Manage Result Sections
        </h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Manage which results appear in "आज के नतीजे - भाग 1" and "आज के नतीजे - भाग 2" on the website.
        </p>
      </div>

      {/* Tabs */}
      <div className="admin-result-tabs" style={{ display: "flex", gap: "8px", marginBottom: "24px", borderBottom: "2px solid #e5e7eb", flexWrap: "wrap" }}>
        <button
          className="admin-result-tab-btn"
          onClick={() => setActiveTab('part1')}
          style={{
            padding: "12px 24px",
            backgroundColor: activeTab === 'part1' ? "#FFD700" : "transparent",
            color: activeTab === 'part1' ? "#000" : "#6b7280",
            border: "none",
            borderBottom: activeTab === 'part1' ? "3px solid #FFD700" : "3px solid transparent",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            marginBottom: "-2px",
            flex: "1 1 auto",
            minWidth: "120px",
          }}
        >
          📊 भाग 1 (Part 1)
        </button>
        <button
          className="admin-result-tab-btn"
          onClick={() => setActiveTab('part2')}
          style={{
            padding: "12px 24px",
            backgroundColor: activeTab === 'part2' ? "#FFD700" : "transparent",
            color: activeTab === 'part2' ? "#000" : "#6b7280",
            border: "none",
            borderBottom: activeTab === 'part2' ? "3px solid #FFD700" : "3px solid transparent",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            marginBottom: "-2px",
            flex: "1 1 auto",
            minWidth: "120px",
          }}
        >
          📊 भाग 2 (Part 2)
        </button>
      </div>

      {/* Content */}
      <div style={{ display: "grid", gap: "24px" }}>
        {/* Add Result Section */}
        <div
          className="admin-form-container"
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "12px",
            border: "2px solid #e5e7eb",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
            ➕ Add Result to {activeTab === 'part1' ? 'Part 1' : 'Part 2'}
          </h2>
          <div>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "bold",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Select Result
            </label>
            <select
              onChange={(e) => {
                if (e.target.value) {
                  handleAddResult(activeTab, e.target.value)
                  e.target.value = ""
                }
              }}
              style={{
                width: "100%",
                padding: "12px",
                border: "2px solid #FFD700",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              <option value="">-- Select a result to add --</option>
              {availableResults(activeTab).map((result) => (
                <option key={result._id || result.id} value={result._id || result.id}>
                  {result.game} - {result.date} - {result.time} - {result.todayResult || 'WAITING'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Current Results List */}
        <div
          className="admin-form-container"
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "12px",
            border: "2px solid #FFD700",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
            📋 {activeTab === 'part1' ? 'Part 1' : 'Part 2'} Results ({activeTab === 'part1' ? part1Results.length : part2Results.length})
          </h2>

          {(activeTab === 'part1' ? part1Results : part2Results).length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", color: "#6b7280" }}>
              No results added yet. Add results using the dropdown above.
            </div>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {(activeTab === 'part1' ? part1Results : part2Results).map((result, index) => (
                <div
                  key={result._id || result.id || index}
                  className="admin-result-item"
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "16px",
                    borderRadius: "8px",
                    border: "2px solid #e5e7eb",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ flex: "1 1 100%", minWidth: "200px" }}>
                    <div className="admin-result-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", fontSize: "14px" }}>
                      <div>
                        <strong>#{index + 1}</strong> {result.game || 'N/A'}
                      </div>
                      <div>Date: {result.date || 'N/A'}</div>
                      <div>Time: {result.time || 'N/A'}</div>
                      <div>Result: {result.todayResult || 'WAITING'}</div>
                    </div>
                  </div>
                  <div className="admin-result-actions" style={{ display: "flex", gap: "8px", marginLeft: "16px", flexWrap: "wrap" }}>
                    <button
                      onClick={() => handleMoveUp(activeTab, index)}
                      disabled={index === 0}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: index === 0 ? "#ccc" : "#3b82f6",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "12px",
                        cursor: index === 0 ? "not-allowed" : "pointer",
                        flex: "1 1 auto",
                        minWidth: "80px",
                      }}
                    >
                      ⬆️ Up
                    </button>
                    <button
                      onClick={() => handleMoveDown(activeTab, index)}
                      disabled={index === (activeTab === 'part1' ? part1Results : part2Results).length - 1}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: index === (activeTab === 'part1' ? part1Results : part2Results).length - 1 ? "#ccc" : "#3b82f6",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "12px",
                        cursor: index === (activeTab === 'part1' ? part1Results : part2Results).length - 1 ? "not-allowed" : "pointer",
                        flex: "1 1 auto",
                        minWidth: "80px",
                      }}
                    >
                      ⬇️ Down
                    </button>
                    <button
                      onClick={() => handleRemoveResult(activeTab, index)}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: "#ef4444",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "12px",
                        cursor: "pointer",
                        flex: "1 1 auto",
                        minWidth: "80px",
                      }}
                    >
                      🗑️ Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save Button */}
        <div style={{ textAlign: "center" }}>
          <button
            onClick={() => handleSave(activeTab)}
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
            {saving ? "⏳ Saving..." : `💾 Save ${activeTab === 'part1' ? 'Part 1' : 'Part 2'}`}
          </button>
        </div>
      </div>
    </div>
  )
}
