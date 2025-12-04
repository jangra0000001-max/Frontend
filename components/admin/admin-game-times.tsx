"use client"
import { useState, useEffect } from "react"
import { toast } from "sonner"

export default function AdminGameTimes() {
  const [gameOptions, setGameOptions] = useState<string[]>([])
  const [gameTimes, setGameTimes] = useState<Map<string, string>>(new Map())
  const [editingTimes, setEditingTimes] = useState<Map<string, string>>(new Map())
  const [savingTimes, setSavingTimes] = useState(false)
  const [loading, setLoading] = useState(true)
  const [newGameName, setNewGameName] = useState("")
  const [showAddGame, setShowAddGame] = useState(false)
  const [addingGame, setAddingGame] = useState(false)

  // Fetch games on mount
  useEffect(() => {
    fetchGames()
  }, [])

  // Fetch game times after games are loaded
  useEffect(() => {
    if (gameOptions.length > 0) {
      fetchGameTimes()
    }
  }, [gameOptions.length])

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games')
      const result = await response.json()
      if (result.success) {
        // Handle both old format (strings) and new format (objects with _id, name, time)
        const games = result.data.map((item: any) => 
          typeof item === 'string' ? item : item.name
        )
        setGameOptions(games)
      } else {
        // Fallback to default games
        setGameOptions([
          "SADAR BAZAR", "GWALIOR", "DELHI MATKA", "SHRI GANESH", "AGRA", 
          "FARIDABAD", "ALWAR", "GAZIABAD", "DWARKA", "GALI", "DISAWAR", 
          "GHAZIABAD", "DELHI BAZAAR", "TAJ", "NEW DELHI"
        ])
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

  // Default times for common locations
  const getDefaultTimes = () => {
    const defaults: Record<string, string> = {
      "SADAR BAZAR": "1:40 PM",
      "GWALIOR": "2:40 PM",
      "DELHI MATKA": "3:40 PM",
      "SHRI GANESH": "4:40 PM",
      "AGRA": "5:30 PM",
      "FARIDABAD": "6:10 PM",
      "ALWAR": "7:30 PM",
      "GAZIABAD": "9:50 PM",
      "DWARKA": "10:30 PM",
      "GALI": "11:40 PM",
      "DISAWAR": "1:40 PM",
      "GHAZIABAD": "2:40 PM",
      "DELHI BAZAAR": "3:15 PM",
      "DELHI BAZZAR": "3:15 PM",
      "TAJ": "4:40 PM",
      "NEW DELHI": "5:30 PM",
      "DEEPU": "6:10 PM",
      "GWALIOUR": "2:40 PM",
      "SADAR BAZZAR": "1:40 PM",
    }
    return defaults
  }

  const fetchGameTimes = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/game-times')
      const result = await response.json()
      const defaults = getDefaultTimes()
      const timesMap = new Map<string, string>()
      
      if (result.success && result.data.length > 0) {
        // Use saved times from database
        result.data.forEach((gt: any) => {
          timesMap.set(gt.game, gt.time)
        })
      }
      
      // Fill in defaults for games that don't have saved times
      gameOptions.forEach(game => {
        if (!timesMap.has(game) && defaults[game]) {
          timesMap.set(game, defaults[game])
        } else if (!timesMap.has(game)) {
          timesMap.set(game, "N/A")
        }
      })
      
      setGameTimes(timesMap)
      setEditingTimes(new Map(timesMap))
    } catch (error) {
      console.error('Error fetching game times:', error)
      // On error, use defaults
      const defaults = getDefaultTimes()
      const timesMap = new Map<string, string>()
      gameOptions.forEach(game => {
        timesMap.set(game, defaults[game] || "N/A")
      })
      setGameTimes(timesMap)
      setEditingTimes(new Map(timesMap))
    } finally {
      setLoading(false)
    }
  }

  const handleTimeChange = (game: string, time: string) => {
    const newEditingTimes = new Map(editingTimes)
    newEditingTimes.set(game, time)
    setEditingTimes(newEditingTimes)
  }

  const handleSaveAllTimes = async () => {
    try {
      setSavingTimes(true)
      const gameTimesArray = Array.from(editingTimes.entries())
        .filter(([game, time]) => time !== "N/A")
        .map(([game, time]) => ({
          game,
          time
        }))

      const response = await fetch('/api/game-times', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameTimes: gameTimesArray })
      })

      const result = await response.json()
      if (result.success) {
        setGameTimes(new Map(editingTimes))
        toast.success('All game times saved successfully!')
      } else {
        toast.error(result.error || "An error occurred")
      }
    } catch (error) {
      console.error('Error saving game times:', error)
      toast.error('Failed to save game times')
    } finally {
      setSavingTimes(false)
    }
  }

  const handleInitializeDefaults = async () => {
    if (confirm('This will set default times for all locations. Continue?')) {
      const defaults = getDefaultTimes()
      const newTimes = new Map<string, string>()
      
      gameOptions.forEach(game => {
        newTimes.set(game, defaults[game] || "N/A")
      })
      
      setEditingTimes(newTimes)
      
      // Auto-save
      const gameTimesArray = Array.from(newTimes.entries())
        .filter(([game, time]) => time !== "N/A")
        .map(([game, time]) => ({
          game,
          time
        }))

      try {
        setSavingTimes(true)
        const response = await fetch('/api/game-times', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameTimes: gameTimesArray })
        })

        const result = await response.json()
        if (result.success) {
          setGameTimes(newTimes)
          alert('✅ Default times initialized successfully!')
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      } catch (error) {
        console.error('Error initializing defaults:', error)
        alert('❌ Failed to initialize defaults')
      } finally {
        setSavingTimes(false)
      }
    }
  }

  const handleAddNewGame = async () => {
    if (!newGameName.trim()) {
      alert("❌ Please enter a game name!")
      return
    }

    const gameName = newGameName.trim().toUpperCase()

    try {
      setAddingGame(true)
      const response = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: gameName })
      })

      const result = await response.json()
      if (result.success) {
        // Add the new game to editingTimes immediately with "N/A"
        const newEditingTimes = new Map(editingTimes)
        newEditingTimes.set(gameName, "N/A")
        setEditingTimes(newEditingTimes)
        
        setNewGameName("")
        setShowAddGame(false)
        alert("✅ Location added successfully!")
        
        // Refresh games list and game times
        await fetchGames()
        setTimeout(() => {
          fetchGameTimes()
        }, 500)
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Error adding game:', error)
      alert('❌ Failed to add location')
    } finally {
      setAddingGame(false)
    }
  }

  // Helper function for time conversion
  const formatTimeForInput = (timeStr: string) => {
    if (!timeStr) return ""
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
    if (!match) return ""
    
    let hours = parseInt(match[1])
    const minutes = match[2]
    const ampm = match[3].toUpperCase()
    
    if (ampm === "PM" && hours !== 12) hours += 12
    if (ampm === "AM" && hours === 12) hours = 0
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`
  }

  if (loading) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <div style={{ fontSize: "16px", fontWeight: "bold" }}>Loading location times...</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>
          ⏰ Manage Location Times
        </h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Set default times for each location. These times will be used when creating new results and for daily cron jobs.
        </p>
      </div>

      {/* Add New Location Section */}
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
        <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
          ➕ Add New Location
        </h2>
        <div style={{ display: "flex", gap: "12px", alignItems: "stretch", flexWrap: "wrap" }}>
          {showAddGame ? (
            <>
              <input
                type="text"
                value={newGameName}
                onChange={(e) => setNewGameName(e.target.value.toUpperCase())}
                placeholder="Enter new location name"
                style={{
                  flex: "1 1 250px",
                  minWidth: "200px",
                  padding: "12px 16px",
                  border: "2px solid #007BFF",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  height: "44px",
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
                onClick={handleAddNewGame}
                disabled={addingGame}
                style={{
                  backgroundColor: addingGame ? "#9ca3af" : "#007BFF",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "12px 24px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  cursor: addingGame ? "not-allowed" : "pointer",
                  opacity: addingGame ? 0.6 : 1,
                  whiteSpace: "nowrap",
                  height: "44px",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {addingGame ? "⏳" : "✅"} Add
              </button>
              <button
                onClick={() => {
                  setShowAddGame(false)
                  setNewGameName("")
                }}
                style={{
                  backgroundColor: "#6b7280",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "12px 16px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  height: "44px",
                  boxSizing: "border-box",
                }}
              >
                ✖️ Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowAddGame(true)}
              style={{
                backgroundColor: "#FFD700",
                color: "#000",
                border: "2px solid #FFD700",
                borderRadius: "8px",
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: "bold",
                cursor: "pointer",
                whiteSpace: "nowrap",
                height: "44px",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              ➕ Add New Location
            </button>
          )}
        </div>
      </div>

      {/* Game Times Management Section */}
      <div
        className="admin-form-container"
        style={{
          backgroundColor: "#fff",
          padding: "28px",
          borderRadius: "16px",
          border: "3px solid #007BFF",
          boxShadow: "0 8px 16px rgba(0,123,255,0.15)",
          marginBottom: "32px",
          background: "linear-gradient(to bottom, #ffffff 0%, #f8faff 100%)",
        }}
      >
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "flex-start", 
          marginBottom: "24px", 
          flexWrap: "wrap", 
          gap: "16px",
          paddingBottom: "20px",
          borderBottom: "2px solid #e5e7eb"
        }}>
          <div>
            <h2 style={{ 
              fontSize: "24px", 
              fontWeight: "bold", 
              color: "#000",
              marginBottom: "8px",
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}>
              <span style={{ fontSize: "28px" }}>⏰</span>
              Manage Location Times
            </h2>
            <p style={{ color: "#6b7280", fontSize: "14px", margin: 0, lineHeight: "1.5" }}>
              Set default times for each location. These times will be used when creating new results and for daily cron jobs.
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              onClick={handleInitializeDefaults}
              disabled={savingTimes}
              style={{
                backgroundColor: savingTimes ? "#9ca3af" : "#10b981",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "12px 20px",
                fontSize: "14px",
                fontWeight: "bold",
                cursor: savingTimes ? "not-allowed" : "pointer",
                opacity: savingTimes ? 0.7 : 1,
                whiteSpace: "nowrap",
                boxShadow: savingTimes ? "none" : "0 4px 12px rgba(16,185,129,0.3)",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <span>⚡</span>
              Set Defaults
            </button>
            <button
              onClick={handleSaveAllTimes}
              disabled={savingTimes}
              style={{
                backgroundColor: savingTimes ? "#9ca3af" : "#007BFF",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                fontSize: "15px",
                fontWeight: "bold",
                cursor: savingTimes ? "not-allowed" : "pointer",
                opacity: savingTimes ? 0.7 : 1,
                whiteSpace: "nowrap",
                boxShadow: savingTimes ? "none" : "0 4px 12px rgba(0,123,255,0.3)",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
              onMouseEnter={(e) => {
                if (!savingTimes) {
                  e.currentTarget.style.transform = "translateY(-2px)"
                  e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,123,255,0.4)"
                }
              }}
              onMouseLeave={(e) => {
                if (!savingTimes) {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,123,255,0.3)"
                }
              }}
            >
              {savingTimes ? (
                <>
                  <span className="spinner" style={{ display: "inline-block", width: "16px", height: "16px", border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }}></span>
                  Saving...
                </>
              ) : (
                <>
                  <span>💾</span>
                  Save All Times
                </>
              )}
            </button>
          </div>
        </div>
        
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "16px",
            maxHeight: "600px",
            overflowY: "auto",
            padding: "8px",
            paddingRight: "12px",
          }}
        >
          {gameOptions.map((game, index) => {
            const currentTime = editingTimes.get(game) || gameTimes.get(game) || "N/A"
            const hasTime = currentTime !== "N/A"
            return (
              <div
                key={game}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  padding: "16px",
                  backgroundColor: hasTime ? "#f0f9ff" : "#fafafa",
                  borderRadius: "12px",
                  border: hasTime ? "2px solid #007BFF" : "2px solid #e5e7eb",
                  boxShadow: hasTime ? "0 2px 8px rgba(0,123,255,0.1)" : "0 1px 3px rgba(0,0,0,0.05)",
                  transition: "all 0.2s ease",
                  position: "relative",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)"
                  e.currentTarget.style.boxShadow = hasTime ? "0 4px 12px rgba(0,123,255,0.2)" : "0 2px 6px rgba(0,0,0,0.1)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = hasTime ? "0 2px 8px rgba(0,123,255,0.1)" : "0 1px 3px rgba(0,0,0,0.05)"
                }}
              >
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "space-between",
                  marginBottom: "4px"
                }}>
                  <div style={{ 
                    fontSize: "15px", 
                    fontWeight: "bold", 
                    color: "#000",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    <span style={{ 
                      fontSize: "12px", 
                      color: "#6b7280",
                      backgroundColor: "#e5e7eb",
                      padding: "2px 8px",
                      borderRadius: "12px",
                      fontWeight: "600"
                    }}>
                      #{index + 1}
                    </span>
                    {game}
                  </div>
                  {hasTime && (
                    <span style={{
                      fontSize: "18px",
                      lineHeight: "1"
                    }}>⏰</span>
                  )}
                </div>
                
                <div style={{ 
                  display: "flex", 
                  gap: "10px", 
                  alignItems: "stretch",
                  flexWrap: "wrap"
                }}>
                  <div style={{ flex: "1", minWidth: "140px" }}>
                    <label style={{
                      display: "block",
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#6b7280",
                      marginBottom: "4px",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px"
                    }}>
                      Time Picker
                    </label>
                    <input
                      type="time"
                      value={currentTime === "N/A" ? "" : formatTimeForInput(currentTime)}
                      onChange={(e) => {
                        const timeValue = e.target.value
                        if (timeValue) {
                          const [hours, minutes] = timeValue.split(':')
                          const hour = parseInt(hours)
                          const ampm = hour >= 12 ? 'PM' : 'AM'
                          const displayHour = hour % 12 || 12
                          const formattedTime = `${displayHour}:${minutes} ${ampm}`
                          handleTimeChange(game, formattedTime)
                        } else {
                          handleTimeChange(game, "N/A")
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: hasTime ? "2px solid #007BFF" : "2px solid #d1d5db",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        backgroundColor: "#fff",
                        color: "#000",
                        transition: "all 0.2s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#007BFF"
                        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(0,123,255,0.1)"
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.boxShadow = "none"
                      }}
                    />
                  </div>
                  
                  <div style={{ flex: "1", minWidth: "160px" }}>
                    <label style={{
                      display: "block",
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#6b7280",
                      marginBottom: "4px",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px"
                    }}>
                      Quick Select
                    </label>
                    <select
                      value={currentTime}
                      onChange={(e) => handleTimeChange(game, e.target.value)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: hasTime ? "2px solid #007BFF" : "2px solid #d1d5db",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        backgroundColor: "#fff",
                        color: currentTime === "N/A" ? "#9ca3af" : "#000",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#007BFF"
                        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(0,123,255,0.1)"
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.boxShadow = "none"
                      }}
                    >
                      <option value="N/A" style={{ color: "#9ca3af" }}>Select Time</option>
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
                
                {hasTime && (
                  <div style={{
                    fontSize: "12px",
                    color: "#007BFF",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    marginTop: "4px"
                  }}>
                    <span>✓</span>
                    Time set: {currentTime}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
            .admin-form-container::-webkit-scrollbar {
              width: 8px;
            }
            .admin-form-container::-webkit-scrollbar-track {
              background: #f1f1f1;
              border-radius: 10px;
            }
            .admin-form-container::-webkit-scrollbar-thumb {
              background: #007BFF;
              border-radius: 10px;
            }
            .admin-form-container::-webkit-scrollbar-thumb:hover {
              background: #0056b3;
            }
          `
        }} />
      </div>
    </div>
  )
}

