"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"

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

const INDIA_TIMEZONE = "Asia/Kolkata"

function formatDateToDDMMYYYY(date: Date = new Date()) {
  const d = new Date(date.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }))
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}/${month}/${year}`
}

interface GameOption {
  _id: string
  name: string
  time: string | null
}

export default function AdminHighlights() {
  const [gameOptions, setGameOptions] = useState<GameOption[]>([])
  const [highlightedResults, setHighlightedResults] = useState<Result[]>([])
  const [selectedGameIds, setSelectedGameIds] = useState<string[]>(['', ''])
  const [topnotchGameId, setTopnotchGameId] = useState<string>('')
  const [topnotchResult, setTopnotchResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      await fetchGames()
      await fetchHighlights()
    }
    loadData()
  }, [])

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games')
      const result = await response.json()
      if (result.success) {
        // Store full game objects with _id, name, and time
        const games = result.data.map((item: any) => {
          if (typeof item === 'string') {
            // Old format - create object with just name
            return { _id: '', name: item, time: null }
          }
          return {
            _id: item._id || '',
            name: item.name || item,
            time: item.time || null
          }
        })
        setGameOptions(games)
      }
    } catch (error) {
      console.error('Error fetching games:', error)
      toast.error('Failed to fetch locations')
    }
  }

  const fetchHighlights = async () => {
    try {
      setLoading(true)
      
      // Ensure we have game options loaded
      let currentGameOptions = gameOptions
      if (currentGameOptions.length === 0) {
        const gamesResponse = await fetch('/api/games')
        const gamesData = await gamesResponse.json()
        if (gamesData.success) {
          const games = gamesData.data.map((item: any) => {
            if (typeof item === 'string') {
              return { _id: '', name: item, time: null }
            }
            return {
              _id: item._id || '',
              name: item.name || item,
              time: item.time || null
            }
          })
          currentGameOptions = games
          setGameOptions(games)
        }
      }
      
      const response = await fetch('/api/highlights')
      const result = await response.json()
      if (result.success) {
        if (result.data.results && result.data.results.length > 0) {
          setHighlightedResults(result.data.results)
          // Extract game names from results and find their IDs
          const gameNames = result.data.results.map((r: Result) => r.game || '')
          const gameIds: string[] = []
          for (const gameName of gameNames) {
            const game = currentGameOptions.find(g => g.name === gameName)
            if (game && game._id) {
              gameIds.push(game._id)
            } else {
              // If game not found, fetch games again to ensure we have it
              const gamesResponse = await fetch('/api/games')
              const gamesData = await gamesResponse.json()
              if (gamesData.success) {
                const foundGame = gamesData.data.find((g: any) => 
                  (typeof g === 'string' ? g : g.name) === gameName
                )
                if (foundGame && typeof foundGame !== 'string' && foundGame._id) {
                  gameIds.push(foundGame._id)
                }
              }
            }
          }
          setSelectedGameIds([gameIds[0] || '', gameIds[1] || ''])
        } else if (result.data.gameIds && result.data.gameIds.length > 0) {
          // New format: using game IDs
          setSelectedGameIds([result.data.gameIds[0] || '', result.data.gameIds[1] || ''])
        } else if (result.data.resultIds && result.data.resultIds.length > 0) {
          // Legacy format: convert result IDs to game IDs
          const resultsResponse = await fetch('/api/results')
          const resultsData = await resultsResponse.json()
          if (resultsData.success) {
            const gameNames: string[] = []
            for (const id of result.data.resultIds) {
              const foundResult = resultsData.data.find((r: any) => 
                (r._id || r.id) === id
              )
              if (foundResult) {
                gameNames.push(foundResult.game)
              }
            }
            // Find game IDs for these names
            const gameIds: string[] = []
            for (const gameName of gameNames) {
              const game = currentGameOptions.find(g => g.name === gameName)
              if (game && game._id) {
                gameIds.push(game._id)
              } else {
                // Fetch games if not found
                const gamesResponse = await fetch('/api/games')
                const gamesData = await gamesResponse.json()
                if (gamesData.success) {
                  const foundGame = gamesData.data.find((g: any) => 
                    (typeof g === 'string' ? g : g.name) === gameName
                  )
                  if (foundGame && typeof foundGame !== 'string' && foundGame._id) {
                    gameIds.push(foundGame._id)
                  }
                }
              }
            }
            setSelectedGameIds([gameIds[0] || '', gameIds[1] || ''])
          }
        }
        // Set topnotch game ID and result
        if (result.data.topnotch) {
          const topnotchGameName = result.data.topnotch.game || ''
          const topnotchGame = currentGameOptions.find(g => g.name === topnotchGameName)
          if (topnotchGame && topnotchGame._id) {
            setTopnotchGameId(topnotchGame._id)
          }
          setTopnotchResult(result.data.topnotch)
        } else if (result.data.topnotchGameId) {
          setTopnotchGameId(result.data.topnotchGameId)
        }
      }
    } catch (error) {
      console.error('Error fetching highlights:', error)
      toast.error('Failed to fetch highlights')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (selectedGameIds[0] === '' || selectedGameIds[1] === '') {
      toast.error('Please select 2 locations to highlight')
      return
    }

    try {
      setSaving(true)

      const response = await fetch('/api/highlights', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameIds: [selectedGameIds[0], selectedGameIds[1]],
          topnotchGameId: topnotchGameId || null
        })
      })
      const result = await response.json()
      if (result.success) {
        toast.success('Highlights saved successfully!')
        fetchHighlights()
      } else {
        toast.error('Failed to save highlights', {
          description: result.error || 'Unknown error occurred',
        })
      }
    } catch (error) {
      console.error('Error saving highlights:', error)
      toast.error('Failed to save highlights', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSelectChange = (index: number, gameId: string) => {
    const newSelectedGameIds = [...selectedGameIds]
    newSelectedGameIds[index] = gameId
    setSelectedGameIds(newSelectedGameIds)
  }

  const getSelectedGame = (index: number): GameOption | null => {
    const gameId = selectedGameIds[index]
    if (!gameId) return null
    return gameOptions.find(g => g._id === gameId) || null
  }

  const handleTopnotchChange = (gameId: string) => {
    setTopnotchGameId(gameId)
    if (!gameId) {
      setTopnotchResult(null)
    }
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
          Select 2 locations to display prominently in the live results section, and optionally select a topnotch location to show today and yesterday results.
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
              Select Location
            </label>
            <select
              value={selectedGameIds[0]}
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
              <option value="">-- Select a location --</option>
              {gameOptions
                .filter(game => {
                  return (!selectedGameIds[1] || game._id !== selectedGameIds[1]) && (!topnotchGameId || game._id !== topnotchGameId);
                })
                .map((game) => (
                  <option key={game._id} value={game._id}>
                    {game.name} {game.time ? `(${game.time})` : ''}
                  </option>
                ))}
            </select>
          </div>

          {getSelectedGame(0) && (
            <div
              style={{
                backgroundColor: "#f8fafc",
                padding: "16px",
                borderRadius: "8px",
                border: "2px solid #e5e7eb",
              }}
            >
              <div style={{ fontSize: "16px", fontWeight: "bold", color: "#000" }}>
                <strong>Location:</strong> {getSelectedGame(0)?.name}
                {getSelectedGame(0)?.time && (
                  <span style={{ fontSize: "14px", color: "#6b7280", marginLeft: "8px" }}>
                    ({getSelectedGame(0)?.time})
                  </span>
                )}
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
              Select Location
            </label>
            <select
              value={selectedGameIds[1]}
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
              <option value="">-- Select a location --</option>
              {gameOptions
                .filter(game => {
                  return (!selectedGameIds[0] || game._id !== selectedGameIds[0]) && (!topnotchGameId || game._id !== topnotchGameId);
                })
                .map((game) => (
                  <option key={game._id} value={game._id}>
                    {game.name} {game.time ? `(${game.time})` : ''}
                  </option>
                ))}
            </select>
          </div>

          {getSelectedGame(1) && (
            <div
              style={{
                backgroundColor: "#f8fafc",
                padding: "16px",
                borderRadius: "8px",
                border: "2px solid #e5e7eb",
              }}
            >
              <div style={{ fontSize: "16px", fontWeight: "bold", color: "#000" }}>
                <strong>Location:</strong> {getSelectedGame(1)?.name}
                {getSelectedGame(1)?.time && (
                  <span style={{ fontSize: "14px", color: "#6b7280", marginLeft: "8px" }}>
                    ({getSelectedGame(1)?.time})
                  </span>
                )}
                </div>
                </div>
          )}
                </div>

        {/* Topnotch Result Slot */}
        <div
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "12px",
            border: "3px solid #10b981",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", marginBottom: "16px" }}>
            🏆 Topnotch Result (Optional)
          </h2>
          <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "16px" }}>
            Select a location to display in the topnotch section showing today and yesterday results below the highlighted games.
          </p>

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
              Select Topnotch Location
            </label>
            <select
              value={topnotchGameId}
              onChange={(e) => handleTopnotchChange(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                border: "2px solid #10b981",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              <option value="">-- No topnotch location --</option>
              {gameOptions
                .filter(game => !selectedGameIds.includes(game._id))
                .map((game) => (
                  <option key={game._id} value={game._id}>
                    {game.name} {game.time ? `(${game.time})` : ''}
                  </option>
                ))}
            </select>
                </div>

          {topnotchGameId && (
            <div
              style={{
                backgroundColor: "#f0fdf4",
                padding: "16px",
                borderRadius: "8px",
                border: "2px solid #10b981",
              }}
            >
              <div style={{ fontSize: "16px", fontWeight: "bold", color: "#000" }}>
                <strong>Location:</strong> {gameOptions.find(g => g._id === topnotchGameId)?.name || 'Unknown'}
                {gameOptions.find(g => g._id === topnotchGameId)?.time && (
                  <span style={{ fontSize: "14px", color: "#6b7280", marginLeft: "8px" }}>
                    ({gameOptions.find(g => g._id === topnotchGameId)?.time})
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Preview Section */}
        {(selectedGameIds[0] || selectedGameIds[1]) && (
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
                const game = getSelectedGame(index)
                return game ? (
                  <div key={index} style={{ marginBottom: "16px", textAlign: "center" }}>
                    <div style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "8px" }}>
                      {game.name}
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
                    No location selected
                  </div>
                )
              })}
              
              {/* Topnotch Preview */}
              {topnotchGameId && (
                <div style={{ marginTop: "24px", padding: "16px", backgroundColor: "#fef3c7", borderRadius: "8px" }}>
                  <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "8px", color: "#000" }}>
                    🏆 Topnotch Location Preview
                  </div>
                  <div style={{ backgroundColor: "#fbbf24", color: "#000", padding: "12px", borderRadius: "6px" }}>
                    <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "4px" }}>
                      {gameOptions.find(g => g._id === topnotchGameId)?.name || 'Unknown'}
                    </div>
                    <div style={{ fontSize: "22px", fontWeight: "bold" }}>
                      <span style={{ color: "#16a34a", marginRight: "8px" }}>-</span>
                      <span style={{ margin: "0 8px" }}>➡️</span>
                      <span style={{ color: "#0ea5e9", marginLeft: "8px" }}>-</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Save Button */}
        <div style={{ textAlign: "center" }}>
          <button
            onClick={handleSave}
            disabled={saving || !selectedGameIds[0] || !selectedGameIds[1]}
            style={{
              backgroundColor: (saving || !selectedGameIds[0] || !selectedGameIds[1]) ? "#9ca3af" : "#16a34a",
              color: "#fff",
              padding: "12px 32px",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: (saving || !selectedGameIds[0] || !selectedGameIds[1]) ? "not-allowed" : "pointer",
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
