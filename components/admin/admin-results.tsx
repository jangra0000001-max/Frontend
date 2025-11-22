"use client"
import type React from "react"
import { useState, useEffect } from "react"

const INDIA_TIMEZONE = "Asia/Kolkata"

const displayDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: INDIA_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

const inputDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: INDIA_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

const getISTDisplayDate = (date: Date = new Date()) => displayDateFormatter.format(date)
const getISTInputDate = (date: Date = new Date()) => inputDateFormatter.format(date)

const parseInputDateToISTDisplay = (value: string) => {
  if (!value) return ""
  const [year, month, day] = value.split("-").map(Number)
  if ([year, month, day].some(Number.isNaN)) return ""
  const utcDate = new Date(Date.UTC(year, month - 1, day))
  return getISTDisplayDate(utcDate)
}

export default function AdminResults() {
  const initialDateInput = getISTInputDate()
  const initialDisplayDate = parseInputDateToISTDisplay(initialDateInput) || getISTDisplayDate()

  const [newResult, setNewResult] = useState({
    game: "GALI",
    yesterdayResult: "",
    todayResult: "",
    time: "",
    date: initialDisplayDate,
  })
  const [timeInputValue, setTimeInputValue] = useState("")
  const [dateInputValue, setDateInputValue] = useState(initialDateInput)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    game: "",
    yesterdayResult: "",
    todayResult: "",
    time: "",
    date: "",
  })

  const [results, setResults] = useState<any[]>([])
  const [filteredResults, setFilteredResults] = useState<any[]>([])
  const [filterDateInput, setFilterDateInput] = useState("")
  const [loading, setLoading] = useState(true)
  const [gameOptions, setGameOptions] = useState<string[]>([])
  const [newGameName, setNewGameName] = useState("")
  const [showAddGame, setShowAddGame] = useState(false)
  const [addingGame, setAddingGame] = useState(false)

  // Fetch results and games from API on mount
  useEffect(() => {
    fetchResults()
    fetchGames()
  }, [])

useEffect(() => {
  if (!filterDateInput) {
    setFilteredResults(results)
    return
  }

  const formattedDate = parseInputDateToISTDisplay(filterDateInput)
  if (formattedDate) {
    setFilteredResults(results.filter((result) => result.date === formattedDate))
  } else {
    setFilteredResults(results)
  }
}, [filterDateInput, results])

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games')
      const result = await response.json()
      if (result.success) {
        setGameOptions(result.data)
      }
    } catch (error) {
      console.error('Error fetching games:', error)
      // Fallback to default games
      setGameOptions([
        "SADAR BAZAR", "GWALIOR", "DELHI MATKA", "SHRI GANESH", "AGRA", 
        "FARIDABAD", "ALWAR", "GAZIABAD", "DWARKA", "GALI", "DISAWAR", 
        "GHAZIABAD", "DELHI BAZAAR", "TAJ", "NEW DELHI"
      ])
    }
  }

  const handleAddNewGame = async () => {
    if (!newGameName.trim()) {
      alert("❌ Please enter a game name!")
      return
    }

    try {
      setAddingGame(true)
      const response = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newGameName.trim() })
      })

      const result = await response.json()
      if (result.success) {
        setNewResult({ ...newResult, game: result.data })
        setNewGameName("")
        setShowAddGame(false)
        alert("✅ Game added successfully!")
        await fetchGames()
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Error adding game:', error)
      alert('❌ Failed to add game')
    } finally {
      setAddingGame(false)
    }
  }

  const fetchResults = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/results')
      const result = await response.json()
      if (result.success) {
        setResults(result.data)
        setFilteredResults(result.data)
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
          const todaysIso = getISTInputDate()
          const todaysDisplay = parseInputDateToISTDisplay(todaysIso) || getISTDisplayDate()
          setNewResult({ game: "GALI", yesterdayResult: "", todayResult: "", time: "", date: todaysDisplay })
          setTimeInputValue("")
          setDateInputValue(todaysIso)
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
          const todaysIso = getISTInputDate()
          const todaysDisplay = parseInputDateToISTDisplay(todaysIso) || getISTDisplayDate()
          setEditingId(null)
          setEditForm({ game: "", yesterdayResult: "", todayResult: "", time: "", date: "" })
          setTimeInputValue("")
          setDateInputValue(todaysIso)
          setNewResult((prev) => ({ ...prev, date: todaysDisplay }))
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
    const todaysIso = getISTInputDate()
    const todaysDisplay = parseInputDateToISTDisplay(todaysIso) || getISTDisplayDate()
    setEditingId(null)
    setEditForm({ game: "", yesterdayResult: "", todayResult: "", time: "", date: "" })
    setTimeInputValue("")
    setDateInputValue(todaysIso)
    setNewResult((prev) => ({ ...prev, date: todaysDisplay }))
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

  const isFilteringByDate = Boolean(filterDateInput)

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
              .admin-form-grid {
                grid-template-columns: 1fr !important;
              }
              .desktop-results-view {
                display: none !important;
              }
              .mobile-results-view {
                display: block !important;
              }
            }
            @media (min-width: 769px) {
              .desktop-results-view {
                display: block !important;
              }
              .mobile-results-view {
                display: none !important;
              }
            }
            @media (max-width: 640px) {
              .admin-results-table td,
              .admin-results-table th {
                padding: 8px 6px !important;
                font-size: 12px !important;
              }
              .admin-results-table {
                min-width: 700px !important;
              }
            }
            @media (max-width: 480px) {
              .admin-form-grid {
                grid-template-columns: 1fr !important;
                gap: 12px !important;
              }
              .admin-form-container {
                padding: 16px !important;
              }
            }
            @media (max-width: 768px) {
              .edit-modal-content {
                padding: 20px !important;
                margin: 16px !important;
              }
            }
          `
        }} />
        <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>➕ Add New Result</h2>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "16px",
              marginBottom: "16px",
            }}
            className="admin-form-grid"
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
                Game Name / Location
              </label>
              
              {showAddGame ? (
                <div style={{ display: "flex", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    value={newGameName}
                    onChange={(e) => setNewGameName(e.target.value.toUpperCase())}
                    placeholder="Enter new game/location name"
                    style={{
                      flex: "1 1 200px",
                      minWidth: "150px",
                      padding: "8px 12px",
                      border: "2px solid #007BFF",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                      height: "38px",
                      boxSizing: "border-box",
                    }}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddNewGame()
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddNewGame}
                    disabled={addingGame}
                    style={{
                      backgroundColor: addingGame ? "#666" : "#007BFF",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "8px 16px",
                      fontSize: "14px",
                      fontWeight: "bold",
                      cursor: addingGame ? "not-allowed" : "pointer",
                      opacity: addingGame ? 0.6 : 1,
                      whiteSpace: "nowrap",
                      height: "38px",
                      boxSizing: "border-box",
                    }}
                  >
                    {addingGame ? "⏳" : "✅"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddGame(false)}
                    style={{
                      backgroundColor: "#666",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "8px 12px",
                      fontSize: "14px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      height: "38px",
                      boxSizing: "border-box",
                    }}
                  >
                    ✖️ Cancel
                  </button>
                </div>
              ) : null}
              
              <div style={{ display: "flex", gap: "8px", alignItems: "stretch", flexWrap: "wrap" }}>
                <select
                  value={newResult.game}
                  onChange={(e) => setNewResult({ ...newResult, game: e.target.value })}
                  style={{
                    flex: "1 1 150px",
                    minWidth: "120px",
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    height: "38px",
                    boxSizing: "border-box",
                    lineHeight: "1.5",
                  }}
                >
                  {gameOptions.length > 0 ? (
                    gameOptions.map((game) => (
                      <option key={game} value={game}>
                        {game}
                      </option>
                    ))
                  ) : (
                    <option value="GALI">Loading...</option>
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddGame(!showAddGame)}
                  style={{
                    backgroundColor: showAddGame ? "#FFD700" : "#000",
                    color: "#fff",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    fontSize: "12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    height: "38px",
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "0 0 auto",
                  }}
                >
                  ➕ Add New
                </button>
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
                  height: "38px",
                  boxSizing: "border-box",
                  lineHeight: "1.5",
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
              <div style={{ display: "flex", gap: "8px", alignItems: "stretch", flexWrap: "wrap" }}>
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
                    flex: "1 1 120px",
                    minWidth: "100px",
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    height: "38px",
                    boxSizing: "border-box",
                    lineHeight: "1.5",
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
                    flex: "1 1 120px",
                    minWidth: "100px",
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    backgroundColor: "#fff",
                    height: "38px",
                    boxSizing: "border-box",
                    lineHeight: "1.5",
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
              <div style={{ display: "flex", gap: "8px", alignItems: "stretch", flexWrap: "wrap" }}>
                <input
                  type="date"
                  value={dateInputValue}
                  max={getISTInputDate()}
                  onChange={(e) => {
                    const dateValue = e.target.value
                    setDateInputValue(dateValue)
                    const formattedDate = parseInputDateToISTDisplay(dateValue)
                    if (formattedDate) {
                      setNewResult((prev) => ({ ...prev, date: formattedDate }))
                    }
                  }}
                  style={{
                    flex: "1 1 150px",
                    minWidth: "120px",
                    padding: "8px 12px",
                    border: "2px solid #FFD700",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    height: "38px",
                    boxSizing: "border-box",
                    lineHeight: "1.5",
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    const todayIso = getISTInputDate()
                    const formattedDate = parseInputDateToISTDisplay(todayIso) || getISTDisplayDate()
                    setDateInputValue(todayIso)
                    setNewResult((prev) => ({ ...prev, date: formattedDate }))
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
                    height: "38px",
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "0 0 auto",
                  }}
                >
                  📅 Today
                </button>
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
                  visibility: "hidden",
                }}
              >
                Actions
              </label>
              <button
                type="submit"
                style={{
                  width: "100%",
                  backgroundColor: "#000",
                  color: "#FFD700",
                  padding: "8px 16px",
                  border: "2px solid #FFD700",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  height: "38px",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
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
        className="admin-form-container"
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

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div style={{ fontSize: "14px", fontWeight: "bold", color: "#111827" }}>
            Filter by Date (IST)
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="date"
              value={filterDateInput}
              max={getISTInputDate()}
              onChange={(e) => setFilterDateInput(e.target.value)}
              style={{
                padding: "8px 12px",
                border: "2px solid #FFD700",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: "bold",
                height: "38px",
                boxSizing: "border-box",
                lineHeight: "1.5",
                minWidth: "160px",
              }}
            />
            {isFilteringByDate && (
              <button
                type="button"
                onClick={() => setFilterDateInput("")}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#6B7280",
                  color: "#FFF",
                  border: "2px solid #6B7280",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  height: "38px",
                  boxSizing: "border-box",
                }}
              >
                ✖️ Clear
              </button>
            )}
          </div>
          <div
            style={{
              marginLeft: "auto",
              fontSize: "14px",
              color: "#374151",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            Showing {filteredResults.length} / {results.length} results
            {isFilteringByDate && filteredResults.length > 0 && (
              <span style={{ color: "#2563EB", fontWeight: 600 }}>
                {parseInputDateToISTDisplay(filterDateInput)}
              </span>
            )}
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="mobile-results-view" style={{ display: "none" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", fontSize: "16px", fontWeight: "bold" }}>
              ⏳ Loading results...
            </div>
          ) : results.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", fontSize: "16px", fontWeight: "bold", color: "#666" }}>
              📭 No results found. Add your first result above!
            </div>
          ) : filteredResults.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", fontSize: "16px", fontWeight: "bold", color: "#666" }}>
              📅 No results for the selected date.
            </div>
          ) : (
            <div style={{ display: "grid", gap: "16px" }}>
              {filteredResults.map((result, index) => {
                const resultId = result._id || result.id
                return (
                  <div
                    key={resultId}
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
                        <h3 style={{ fontSize: "18px", fontWeight: "bold", color: "#000", marginBottom: "4px" }}>
                          {result.game}
                        </h3>
                        <div style={{ fontSize: "12px", color: "#666" }}>
                          {result.date} • {result.time}
                        </div>
                      </div>
                      <span
                        style={{
                          backgroundColor: "#00FF00",
                          color: "#000",
                          padding: "4px 12px",
                          borderRadius: "12px",
                          fontSize: "11px",
                          fontWeight: "bold",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {result.status}
                      </span>
                    </div>

                    <div style={{ 
                      display: "grid", 
                      gridTemplateColumns: "1fr 1fr", 
                      gap: "12px", 
                      marginBottom: "16px",
                      padding: "12px",
                      backgroundColor: "#fff",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                    }}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>Yesterday</div>
                        <div style={{ fontSize: "24px", fontWeight: "bold", color: "#FF0000" }}>
                          {result.yesterdayResult || "N/A"}
                        </div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>Today</div>
                        <div style={{ 
                          fontSize: "24px", 
                          fontWeight: "bold", 
                          color: result.todayResult === "WAITING..." ? "#FFA500" : "#FF0000" 
                        }}>
                          {result.todayResult}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "8px", justifyContent: "stretch" }}>
                      <button
                        onClick={() => handleEdit(resultId)}
                        style={{
                          flex: 1,
                          backgroundColor: "#007BFF",
                          color: "#FFF",
                          border: "none",
                          padding: "12px",
                          borderRadius: "8px",
                          fontSize: "14px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(resultId)}
                        style={{
                          flex: 1,
                          backgroundColor: "#FF0000",
                          color: "#FFF",
                          border: "none",
                          padding: "12px",
                          borderRadius: "8px",
                          fontSize: "14px",
                          fontWeight: "bold",
                          cursor: "pointer",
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
          )}
        </div>

        {/* Desktop Table View */}
        <div className="desktop-results-view" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <table className="admin-results-table" style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
            <thead>
              <tr style={{ backgroundColor: "#FFD700" }}>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "left",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Game
                </th>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Yesterday's Result
                </th>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Today's Result
                </th>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Time
                </th>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Date
                </th>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    border: "2px solid #000",
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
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
              ) : filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "24px", textAlign: "center" }}>
                    <div style={{ fontSize: "16px", fontWeight: "bold" }}>No results for the selected date</div>
                  </td>
                </tr>
              ) : (
                filteredResults.map((result, index) => {
                  const resultId = result._id || result.id
                  return (
                <tr key={resultId} style={{ backgroundColor: index % 2 === 0 ? "#FFF" : "#F9F9F9" }}>
                  <td
                    style={{
                      padding: "12px 8px",
                      border: "1px solid #000",
                      fontWeight: "bold",
                      fontSize: "14px",
                    }}
                  >
                    {result.game}
                  </td>
                  <td
                    style={{
                      padding: "12px 8px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontSize: "18px",
                      fontWeight: "bold",
                      color: "#FF0000",
                    }}
                  >
                    {result.yesterdayResult}
                  </td>
                  <td
                    style={{
                      padding: "12px 8px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontSize: "18px",
                      fontWeight: "bold",
                      color: result.todayResult === "WAITING..." ? "#FFA500" : "#FF0000",
                    }}
                  >
                    {result.todayResult}
                  </td>
                  <td
                    style={{
                      padding: "12px 8px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontWeight: "bold",
                      fontSize: "14px",
                    }}
                  >
                    {result.time}
                  </td>
                  <td
                    style={{
                      padding: "12px 8px",
                      border: "1px solid #000",
                      textAlign: "center",
                      fontWeight: "bold",
                      fontSize: "14px",
                    }}
                  >
                    {result.date}
                  </td>
                  <td style={{ padding: "12px 8px", border: "1px solid #000", textAlign: "center" }}>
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
                  <td style={{ padding: "12px 8px", border: "1px solid #000", textAlign: "center" }}>
                    <div style={{ display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap" }}>
                      <button
                        onClick={() => handleEdit(resultId)}
                        style={{
                          backgroundColor: "#007BFF",
                          color: "#FFF",
                          border: "none",
                          padding: "6px 10px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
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
                          padding: "6px 10px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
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
            padding: "16px",
          }}
        >
          <div
            className="edit-modal-content"
            style={{
              backgroundColor: "#fff",
              padding: "24px",
              borderRadius: "12px",
              border: "3px solid #FFD700",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: "#000", marginBottom: "24px" }}>
              ✏️ Edit Result
            </h2>

            <form onSubmit={handleUpdate}>
              <div
                className="admin-form-grid"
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
                      height: "38px",
                      boxSizing: "border-box",
                      lineHeight: "1.5",
                    }}
                  >
                    {gameOptions.length > 0 ? (
                      gameOptions.map((game) => (
                        <option key={game} value={game}>
                          {game}
                        </option>
                      ))
                    ) : (
                      <option value="">Loading...</option>
                    )}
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
                      height: "38px",
                      boxSizing: "border-box",
                      lineHeight: "1.5",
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
                      height: "38px",
                      boxSizing: "border-box",
                      lineHeight: "1.5",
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
                  <div style={{ display: "flex", gap: "8px", alignItems: "stretch", flexWrap: "wrap" }}>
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
                        flex: "1 1 120px",
                        minWidth: "100px",
                        padding: "8px 12px",
                        border: "2px solid #FFD700",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "bold",
                        height: "38px",
                        boxSizing: "border-box",
                        lineHeight: "1.5",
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
                        flex: "1 1 120px",
                        minWidth: "100px",
                        padding: "8px 12px",
                        border: "2px solid #FFD700",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "bold",
                        backgroundColor: "#fff",
                        height: "38px",
                        boxSizing: "border-box",
                        lineHeight: "1.5",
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
                  <div style={{ display: "flex", gap: "8px", alignItems: "stretch", flexWrap: "wrap" }}>
                    <input
                      type="date"
                      value={dateInputValue}
                      max={getISTInputDate()}
                      onChange={(e) => {
                        const dateValue = e.target.value
                        setDateInputValue(dateValue)
                        const formattedDate = parseInputDateToISTDisplay(dateValue)
                        if (formattedDate) {
                          setEditForm({ ...editForm, date: formattedDate })
                        }
                      }}
                      style={{
                        flex: "1 1 150px",
                        minWidth: "120px",
                        padding: "8px 12px",
                        border: "2px solid #FFD700",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontWeight: "bold",
                        height: "38px",
                        boxSizing: "border-box",
                        lineHeight: "1.5",
                      }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const todayIso = getISTInputDate()
                        const formattedDate = parseInputDateToISTDisplay(todayIso) || getISTDisplayDate()
                        setDateInputValue(todayIso)
                        setEditForm({ ...editForm, date: formattedDate })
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
                        height: "38px",
                        boxSizing: "border-box",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flex: "0 0 auto",
                      }}
                    >
                      📅 Today
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", flexWrap: "wrap" }}>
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
                    flex: "1 1 120px",
                    minWidth: "100px",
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
                    flex: "1 1 120px",
                    minWidth: "100px",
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
