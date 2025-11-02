"use client"
import type React from "react"
import { useState, useEffect } from "react"

export default function AdminResults() {
  const [newResult, setNewResult] = useState({
    game: "GALI",
    yesterdayResult: "",
    todayResult: "",
    time: "",
    date: "",
  })
  const [timeInputValue, setTimeInputValue] = useState("")
  const [dateInputValue, setDateInputValue] = useState("")

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    game: "",
    yesterdayResult: "",
    todayResult: "",
    time: "",
    date: "",
  })

  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch results from API on mount
  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/results')
      const result = await response.json()
      if (result.success) {
        setResults(result.data)
      }
    } catch (error) {
      console.error('Error fetching results:', error)
      alert('Failed to fetch results')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newResult.todayResult && newResult.time && newResult.date) {
      try {
        const response = await fetch('/api/results', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game: newResult.game,
            todayResult: newResult.todayResult,
            time: newResult.time,
            date: newResult.date,
          })
        })
        const result = await response.json()
        if (result.success) {
          setNewResult({ game: "GALI", yesterdayResult: "", todayResult: "", time: "", date: "" })
          setTimeInputValue("")
          setDateInputValue("")
          alert("✅ Result added successfully and will be displayed on the website!")
          fetchResults() // Refresh list
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      } catch (error) {
        console.error('Error creating result:', error)
        alert('❌ Failed to create result')
      }
    } else {
      alert("❌ Please fill in Today's Result, Time, and Date fields!")
    }
  }

  const handleEdit = (id: string) => {
    const result = results.find(r => r._id === id || r.id === id)
    if (result) {
      setEditingId(id)
      setEditForm({
        game: result.game,
        yesterdayResult: result.yesterdayResult || "N/A",
        todayResult: result.todayResult,
        time: result.time,
        date: result.date,
      })
      // Set input values for time and date pickers
      setTimeInputValue(formatTimeForInput(result.time))
      setDateInputValue(formatDateForInput(result.date))
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId && editForm.todayResult && editForm.time && editForm.date) {
      try {
        const response = await fetch(`/api/results/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game: editForm.game,
            todayResult: editForm.todayResult,
            time: editForm.time,
            date: editForm.date,
          })
        })
        const result = await response.json()
        if (result.success) {
          setEditingId(null)
          setEditForm({ game: "", yesterdayResult: "", todayResult: "", time: "", date: "" })
          setTimeInputValue("")
          setDateInputValue("")
          alert("✅ Result updated successfully!")
          fetchResults() // Refresh list
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      } catch (error) {
        console.error('Error updating result:', error)
        alert('❌ Failed to update result')
      }
    } else {
      alert("❌ Please fill in Today's Result, Time, and Date fields!")
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditForm({ game: "", yesterdayResult: "", todayResult: "", time: "", date: "" })
    setTimeInputValue("")
    setDateInputValue("")
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this result?")) {
      try {
        const response = await fetch(`/api/results/${id}`, {
          method: 'DELETE'
        })
        const result = await response.json()
        if (result.success) {
          alert("🗑️ Result deleted successfully!")
          fetchResults() // Refresh list
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      } catch (error) {
        console.error('Error deleting result:', error)
        alert('❌ Failed to delete result')
      }
    }
  }

  const gameOptions = [
    "SADAR BAZAR", "GWALIOR", "DELHI MATKA", "SHRI GANESH", "AGRA", 
    "FARIDABAD", "ALWAR", "GAZIABAD", "DWARKA", "GALI", "DISAWAR", 
    "GHAZIABAD", "DELHI BAZAAR", "TAJ", "NEW DELHI"
  ]

  // Helper functions for date and time conversion
  const formatTimeForInput = (timeStr: string) => {
    if (!timeStr) return "";
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!match) return "";
    
    let hours = parseInt(match[1]);
    const minutes = match[2];
    const ampm = match[3].toUpperCase();
    
    if (ampm === "PM" && hours !== 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  }

  const formatDateForInput = (dateStr: string) => {
    if (!dateStr) return "";
    const parts = dateStr.split('/');
    if (parts.length !== 3) return "";
    
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2];
    
    return `${year}-${month}-${day}`;
  }

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>
          🎯 Manage Satta King Results
        </h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Add new results and manage existing ones. All changes will be reflected on the main website immediately.
        </p>
      </div>

      {/* Add New Result Form */}
      <div
        style={{
          backgroundColor: "#fff",
          padding: "24px",
          borderRadius: "12px",
          border: "3px solid #FFD700",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          marginBottom: "32px",
        }}
      >
        <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>➕ Add New Result</h2>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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
                Game Name
              </label>
              <select
                value={newResult.game}
                onChange={(e) => setNewResult({ ...newResult, game: e.target.value })}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                {gameOptions.map((game) => (
                  <option key={game} value={game}>
                    {game}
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
                Today's Result (आज का रिजल्ट)
              </label>
              <input
                type="text"
                value={newResult.todayResult}
                onChange={(e) => setNewResult({ ...newResult, todayResult: e.target.value })}
                placeholder="Enter today's result (e.g., 78) or WAITING..."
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
                Time
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="time"
                  value={timeInputValue}
                  onChange={(e) => {
                    const timeValue = e.target.value;
                    setTimeInputValue(timeValue);
                    if (timeValue) {
                      const [hours, minutes] = timeValue.split(':');
                      const hour = parseInt(hours);
                      const ampm = hour >= 12 ? 'PM' : 'AM';
                      const displayHour = hour % 12 || 12;
                      const formattedTime = `${displayHour}:${minutes} ${ampm}`;
                      setNewResult({ ...newResult, time: formattedTime });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                  }}
                  required
                />
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      const timeValue = e.target.value;
                      setNewResult({ ...newResult, time: timeValue });
                      // Convert to 24-hour format for time input
                      const match = timeValue.match(/(\d+):(\d+)\s*(AM|PM)/i);
                      if (match) {
                        let hours = parseInt(match[1]);
                        const minutes = match[2];
                        const ampm = match[3].toUpperCase();
                        if (ampm === 'PM' && hours !== 12) hours += 12;
                        if (ampm === 'AM' && hours === 12) hours = 0;
                        const time24 = `${hours.toString().padStart(2, '0')}:${minutes}`;
                        setTimeInputValue(time24);
                      }
                    }
                  }}
                  style={{
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    backgroundColor: "#fff",
                  }}
                >
                  <option value="">Quick Select</option>
                  <option value="1:40 PM">1:40 PM</option>
                  <option value="2:40 PM">2:40 PM</option>
                  <option value="3:40 PM">3:40 PM</option>
                  <option value="4:40 PM">4:40 PM</option>
                  <option value="5:30 PM">5:30 PM</option>
                  <option value="6:10 PM">6:10 PM</option>
                  <option value="7:30 PM">7:30 PM</option>
                  <option value="9:50 PM">9:50 PM</option>
                  <option value="10:30 PM">10:30 PM</option>
                  <option value="11:40 PM">11:40 PM</option>
                </select>
              </div>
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
                Date
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="date"
                  value={dateInputValue}
                  onChange={(e) => {
                    const dateValue = e.target.value;
                    setDateInputValue(dateValue);
                    if (dateValue) {
                      const date = new Date(dateValue);
                      const day = date.getDate().toString().padStart(2, '0');
                      const month = (date.getMonth() + 1).toString().padStart(2, '0');
                      const year = date.getFullYear();
                      const formattedDate = `${day}/${month}/${year}`;
                      setNewResult({ ...newResult, date: formattedDate });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    const today = new Date();
                    const day = today.getDate().toString().padStart(2, '0');
                    const month = (today.getMonth() + 1).toString().padStart(2, '0');
                    const year = today.getFullYear();
                    const formattedDate = `${day}/${month}/${year}`;
                    const dateInput = `${year}-${month}-${day}`;
                    setDateInputValue(dateInput);
                    setNewResult({ ...newResult, date: formattedDate });
                  }}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: "#007BFF",
                    color: "#FFF",
                    border: "2px solid #007BFF",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  📅 Today
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "end" }}>
              <button
                type="submit"
                style={{
                  width: "100%",
                  backgroundColor: "#000",
                  color: "#FFD700",
                  padding: "10px 16px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                ✅ Add Result
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Results Table */}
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
          📊 All Published Results
        </h2>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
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
                  Game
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
                  Yesterday's Result (कल आया था)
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
                  Today's Result (आज का रिजल्ट)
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
                  Time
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
                  Date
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
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ padding: "24px", textAlign: "center" }}>
                    <div style={{ fontSize: "16px", fontWeight: "bold" }}>Loading results...</div>
                  </td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "24px", textAlign: "center" }}>
                    <div style={{ fontSize: "16px", fontWeight: "bold" }}>No results found</div>
                  </td>
                </tr>
              ) : (
                results.map((result, index) => {
                  const resultId = result._id || result.id
                  return (
                <tr key={resultId} style={{ backgroundColor: index % 2 === 0 ? "#FFF" : "#F9F9F9" }}>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      fontWeight: "bold",
                      fontSize: "16px",
                    }}
                  >
                    {result.game}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#FF0000",
                    }}
                  >
                    {result.yesterdayResult}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: result.todayResult === "WAITING..." ? "#FFA500" : "#FF0000",
                    }}
                  >
                    {result.todayResult}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {result.time}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {result.date}
                  </td>
                  <td style={{ padding: "12px", border: "1px solid #000", textAlign: "center" }}>
                    <span
                      style={{
                        backgroundColor: "#00FF00",
                        color: "#000",
                        padding: "4px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "bold",
                      }}
                    >
                      {result.status}
                    </span>
                  </td>
                  <td style={{ padding: "12px", border: "1px solid #000", textAlign: "center" }}>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                      <button
                        onClick={() => handleEdit(resultId)}
                        style={{
                          backgroundColor: "#007BFF",
                          color: "#FFF",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(resultId)}
                        style={{
                          backgroundColor: "#FF0000",
                          color: "#FFF",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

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
              ✏️ Edit Result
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
                    Game Name
                  </label>
                  <select
                    value={editForm.game}
                    onChange={(e) => setEditForm({ ...editForm, game: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "2px solid #FFD700",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {gameOptions.map((game) => (
                      <option key={game} value={game}>
                        {game}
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
                    Yesterday's Result (कल आया था) - Read Only
                  </label>
                  <input
                    type="text"
                    value={editForm.yesterdayResult}
                    placeholder="Yesterday's result cannot be changed"
                    maxLength={2}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "2px solid #CCCCCC",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                      backgroundColor: "#F5F5F5",
                      color: "#666666",
                      cursor: "not-allowed",
                    }}
                    readOnly
                    disabled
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
                    Today's Result (आज का रिजल्ट)
                  </label>
                  <input
                    type="text"
                    value={editForm.todayResult}
                    onChange={(e) => setEditForm({ ...editForm, todayResult: e.target.value })}
                    placeholder="Enter today's result (e.g., 78) or WAITING..."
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
                    Time
                  </label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="time"
                      value={timeInputValue}
                      onChange={(e) => {
                        const timeValue = e.target.value;
                        setTimeInputValue(timeValue);
                        if (timeValue) {
                          const [hours, minutes] = timeValue.split(':');
                          const hour = parseInt(hours);
                          const ampm = hour >= 12 ? 'PM' : 'AM';
                          const displayHour = hour % 12 || 12;
                          const formattedTime = `${displayHour}:${minutes} ${ampm}`;
                          setEditForm({ ...editForm, time: formattedTime });
                        }
                      }}
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        border: "2px solid #FFD700",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "bold",
                      }}
                      required
                    />
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          const timeValue = e.target.value;
                          setEditForm({ ...editForm, time: timeValue });
                          // Convert to 24-hour format for time input
                          const match = timeValue.match(/(\d+):(\d+)\s*(AM|PM)/i);
                          if (match) {
                            let hours = parseInt(match[1]);
                            const minutes = match[2];
                            const ampm = match[3].toUpperCase();
                            if (ampm === 'PM' && hours !== 12) hours += 12;
                            if (ampm === 'AM' && hours === 12) hours = 0;
                            const time24 = `${hours.toString().padStart(2, '0')}:${minutes}`;
                            setTimeInputValue(time24);
                          }
                        }
                      }}
                      style={{
                        padding: "8px 12px",
                        border: "2px solid #FFD700",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "bold",
                        backgroundColor: "#fff",
                      }}
                    >
                      <option value="">Quick Select</option>
                      <option value="1:40 PM">1:40 PM</option>
                      <option value="2:40 PM">2:40 PM</option>
                      <option value="3:40 PM">3:40 PM</option>
                      <option value="4:40 PM">4:40 PM</option>
                      <option value="5:30 PM">5:30 PM</option>
                      <option value="6:10 PM">6:10 PM</option>
                      <option value="7:30 PM">7:30 PM</option>
                      <option value="9:50 PM">9:50 PM</option>
                      <option value="10:30 PM">10:30 PM</option>
                      <option value="11:40 PM">11:40 PM</option>
                    </select>
                  </div>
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
                    Date
                  </label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="date"
                      value={dateInputValue}
                      onChange={(e) => {
                        const dateValue = e.target.value;
                        setDateInputValue(dateValue);
                        if (dateValue) {
                          const date = new Date(dateValue);
                          const day = date.getDate().toString().padStart(2, '0');
                          const month = (date.getMonth() + 1).toString().padStart(2, '0');
                          const year = date.getFullYear();
                          const formattedDate = `${day}/${month}/${year}`;
                          setEditForm({ ...editForm, date: formattedDate });
                        }
                      }}
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        border: "2px solid #FFD700",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "bold",
                      }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const today = new Date();
                        const day = today.getDate().toString().padStart(2, '0');
                        const month = (today.getMonth() + 1).toString().padStart(2, '0');
                        const year = today.getFullYear();
                        const formattedDate = `${day}/${month}/${year}`;
                        const dateInput = `${year}-${month}-${day}`;
                        setDateInputValue(dateInput);
                        setEditForm({ ...editForm, date: formattedDate });
                      }}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: "#007BFF",
                        color: "#FFF",
                        border: "2px solid #007BFF",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      📅 Today
                    </button>
                  </div>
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
                  style={{
                    backgroundColor: "#000",
                    color: "#FFD700",
                    padding: "10px 20px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✅ Update Result
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
