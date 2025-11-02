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

export default function AdminHighlights() {
  const [allResults, setAllResults] = useState<Result[]>([])
  const [highlightedResults, setHighlightedResults] = useState<Result[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>(['', ''])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchAllResults()
    fetchHighlights()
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

  const fetchHighlights = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/highlights')
      const result = await response.json()
      if (result.success) {
        if (result.data.results && result.data.results.length > 0) {
          setHighlightedResults(result.data.results)
          const ids = result.data.results.map((r: Result) => r._id || r.id || '')
          // Ensure we have exactly 2 slots
          setSelectedIds([ids[0] || '', ids[1] || ''])
        } else if (result.data.resultIds && result.data.resultIds.length > 0) {
          // If we have IDs but results weren't fetched, use the IDs
          setSelectedIds([
            result.data.resultIds[0] || '',
            result.data.resultIds[1] || ''
          ])
        }
      }
    } catch (error) {
      console.error('Error fetching highlights:', error)
      alert('Failed to fetch highlights')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (selectedIds[0] === '' || selectedIds[1] === '') {
      alert('Please select 2 results to highlight')
      return
    }

    try {
      setSaving(true)
      const response = await fetch('/api/highlights', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resultIds: selectedIds
        })
      })
      const result = await response.json()
      if (result.success) {
        alert('✅ Highlights saved successfully!')
        fetchHighlights()
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Error saving highlights:', error)
      alert('❌ Failed to save highlights')
    } finally {
      setSaving(false)
    }
  }

  const handleSelectChange = (index: number, value: string) => {
    const newSelectedIds = [...selectedIds]
    newSelectedIds[index] = value
    setSelectedIds(newSelectedIds)

    // Update highlighted results display
    if (value) {
      const selectedResult = allResults.find(r => (r._id || r.id) === value)
      if (selectedResult) {
        const newHighlighted = [...highlightedResults]
        newHighlighted[index] = selectedResult
        setHighlightedResults(newHighlighted)
      }
    } else {
      const newHighlighted = [...highlightedResults]
      newHighlighted[index] = null as any
      setHighlightedResults(newHighlighted.filter(r => r !== null))
    }
  }

  const getSelectedResult = (index: number) => {
    const id = selectedIds[index]
    return allResults.find(r => (r._id || r.id) === id)
  }

  if (loading) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <div style={{ fontSize: "16px", fontWeight: "bold" }}>Loading highlights...</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>
          ⭐ Highlight Results Management
        </h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Select 2 results to display prominently in the live results section on the homepage.
        </p>
      </div>

      <div style={{ display: "grid", gap: "24px" }}>
        {/* Highlight Slot 1 */}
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
            ⭐ Highlight Slot 1
          </h2>

          <div style={{ marginBottom: "16px" }}>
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
              value={selectedIds[0]}
              onChange={(e) => handleSelectChange(0, e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                border: "2px solid #FFD700",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              <option value="">-- Select a result --</option>
              {allResults
                .filter(r => !selectedIds[1] || (r._id || r.id) !== selectedIds[1])
                .map((result) => (
                  <option key={result._id || result.id} value={result._id || result.id}>
                    {result.game} - {result.date} - {result.time}
                  </option>
                ))}
            </select>
          </div>

          {getSelectedResult(0) && (
            <div
              style={{
                backgroundColor: "#f8fafc",
                padding: "16px",
                borderRadius: "8px",
                border: "2px solid #e5e7eb",
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
                <div>
                  <strong>Game:</strong> {getSelectedResult(0)?.game}
                </div>
                <div>
                  <strong>Date:</strong> {getSelectedResult(0)?.date}
                </div>
                <div>
                  <strong>Time:</strong> {getSelectedResult(0)?.time}
                </div>
                <div>
                  <strong>Result:</strong> {getSelectedResult(0)?.todayResult || 'WAITING'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Highlight Slot 2 */}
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
            ⭐ Highlight Slot 2
          </h2>

          <div style={{ marginBottom: "16px" }}>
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
              value={selectedIds[1]}
              onChange={(e) => handleSelectChange(1, e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                border: "2px solid #FFD700",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              <option value="">-- Select a result --</option>
              {allResults
                .filter(r => !selectedIds[0] || (r._id || r.id) !== selectedIds[0])
                .map((result) => (
                  <option key={result._id || result.id} value={result._id || result.id}>
                    {result.game} - {result.date} - {result.time}
                  </option>
                ))}
            </select>
          </div>

          {getSelectedResult(1) && (
            <div
              style={{
                backgroundColor: "#f8fafc",
                padding: "16px",
                borderRadius: "8px",
                border: "2px solid #e5e7eb",
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
                <div>
                  <strong>Game:</strong> {getSelectedResult(1)?.game}
                </div>
                <div>
                  <strong>Date:</strong> {getSelectedResult(1)?.date}
                </div>
                <div>
                  <strong>Time:</strong> {getSelectedResult(1)?.time}
                </div>
                <div>
                  <strong>Result:</strong> {getSelectedResult(1)?.todayResult || 'WAITING'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Preview Section */}
        {(selectedIds[0] || selectedIds[1]) && (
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
              👁️ Preview
            </h2>
            <div style={{ backgroundColor: "#000", color: "#fff", padding: "24px", borderRadius: "8px" }}>
              {[0, 1].map((index) => {
                const result = getSelectedResult(index)
                return result ? (
                  <div key={index} style={{ marginBottom: "16px", textAlign: "center" }}>
                    <div style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "8px" }}>
                      {result.game}
                    </div>
                    <div
                      style={{
                        backgroundColor: "#dc2626",
                        color: "#fff",
                        fontWeight: "bold",
                        width: "70px",
                        margin: "0 auto",
                        borderRadius: "12px",
                        padding: "6px",
                      }}
                    >
                      WAIT
                    </div>
                  </div>
                ) : (
                  <div key={index} style={{ marginBottom: "16px", textAlign: "center", color: "#6b7280" }}>
                    No result selected
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Save Button */}
        <div style={{ textAlign: "center" }}>
          <button
            onClick={handleSave}
            disabled={saving || !selectedIds[0] || !selectedIds[1]}
            style={{
              backgroundColor: (saving || !selectedIds[0] || !selectedIds[1]) ? "#9ca3af" : "#16a34a",
              color: "#fff",
              padding: "12px 32px",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: (saving || !selectedIds[0] || !selectedIds[1]) ? "not-allowed" : "pointer",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            }}
          >
            {saving ? "⏳ Saving..." : "💾 Save Highlights"}
          </button>
        </div>
      </div>
    </div>
  )
}
