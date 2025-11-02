export default function ComprehensiveChart() {
  const historicalData = [
    { date: "27/07/2025", gali: "47", disawar: "23", faridabad: "89", ghaziabad: "56" },
    { date: "26/07/2025", gali: "12", disawar: "78", faridabad: "34", ghaziabad: "90" },
    { date: "25/07/2025", gali: "65", disawar: "43", faridabad: "21", ghaziabad: "87" },
    { date: "24/07/2025", gali: "98", disawar: "16", faridabad: "52", ghaziabad: "74" },
    { date: "23/07/2025", gali: "31", disawar: "69", faridabad: "85", ghaziabad: "42" },
    { date: "22/07/2025", gali: "77", disawar: "25", faridabad: "63", ghaziabad: "18" },
    { date: "21/07/2025", gali: "54", disawar: "91", faridabad: "37", ghaziabad: "82" },
    { date: "20/07/2025", gali: "29", disawar: "46", faridabad: "75", ghaziabad: "13" },
    { date: "19/07/2025", gali: "83", disawar: "57", faridabad: "24", ghaziabad: "96" },
    { date: "18/07/2025", gali: "41", disawar: "72", faridabad: "58", ghaziabad: "35" },
  ]

  const gameTimings = [
    { game: "GALI", open: "11:45 PM", close: "12:45 AM", status: "ACTIVE" },
    { game: "DISAWAR", open: "05:00 AM", close: "06:00 AM", status: "CLOSED" },
    { game: "FARIDABAD", open: "06:00 PM", close: "07:00 PM", status: "ACTIVE" },
    { game: "GHAZIABAD", open: "08:00 PM", close: "09:00 PM", status: "ACTIVE" },
  ]

  return (
    <section id="charts" style={{ padding: "32px 0" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 16px" }}>
        <h2 style={{ fontSize: "32px", fontWeight: "bold", textAlign: "center", color: "#000", marginBottom: "32px" }}>
          📈 COMPREHENSIVE CHARTS & DATA 📈
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "32px",
            marginBottom: "32px",
          }}
        >
          {/* Game Timings */}
          <div style={{ backgroundColor: "#fff", border: "4px solid #000", borderRadius: "8px", overflow: "hidden" }}>
            <div style={{ background: "linear-gradient(90deg, #16a34a, #15803d)", color: "#fff", padding: "16px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "bold", textAlign: "center" }}>🕐 GAME TIMINGS & STATUS</h3>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#000", color: "#fbbf24" }}>
                    <th style={{ border: "2px solid #ccc", padding: "12px", textAlign: "left", fontWeight: "bold" }}>
                      GAME
                    </th>
                    <th style={{ border: "2px solid #ccc", padding: "12px", textAlign: "center", fontWeight: "bold" }}>
                      OPEN
                    </th>
                    <th style={{ border: "2px solid #ccc", padding: "12px", textAlign: "center", fontWeight: "bold" }}>
                      CLOSE
                    </th>
                    <th style={{ border: "2px solid #ccc", padding: "12px", textAlign: "center", fontWeight: "bold" }}>
                      STATUS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {gameTimings.map((game, index) => (
                    <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#fef3c7" : "#fff" }}>
                      <td style={{ border: "2px solid #ccc", padding: "12px", fontWeight: "bold", fontSize: "16px" }}>
                        {game.game}
                      </td>
                      <td
                        style={{ border: "2px solid #ccc", padding: "12px", textAlign: "center", fontWeight: "bold" }}
                      >
                        {game.open}
                      </td>
                      <td
                        style={{ border: "2px solid #ccc", padding: "12px", textAlign: "center", fontWeight: "bold" }}
                      >
                        {game.close}
                      </td>
                      <td style={{ border: "2px solid #ccc", padding: "12px", textAlign: "center" }}>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "bold",
                            backgroundColor: game.status === "ACTIVE" ? "#16a34a" : "#dc2626",
                            color: "#fff",
                          }}
                        >
                          {game.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Stats */}
          <div
            style={{
              background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
              color: "#fff",
              border: "4px solid #000",
              borderRadius: "8px",
              padding: "24px",
            }}
          >
            <h3 style={{ fontSize: "18px", fontWeight: "bold", textAlign: "center", marginBottom: "24px" }}>
              📊 QUICK STATISTICS
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
              <div
                style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "24px", fontWeight: "bold" }}>8</div>
                <div style={{ fontSize: "14px" }}>Active Games</div>
              </div>
              <div
                style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "24px", fontWeight: "bold" }}>24/7</div>
                <div style={{ fontSize: "14px" }}>Live Updates</div>
              </div>
              <div
                style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "24px", fontWeight: "bold" }}>100%</div>
                <div style={{ fontSize: "14px" }}>Accurate</div>
              </div>
              <div
                style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "24px", fontWeight: "bold" }}>1M+</div>
                <div style={{ fontSize: "14px" }}>Users</div>
              </div>
            </div>
          </div>
        </div>

        {/* Historical Chart */}
        <div style={{ backgroundColor: "#fff", border: "4px solid #000", borderRadius: "8px", overflow: "hidden" }}>
          <div style={{ background: "linear-gradient(90deg, #2563eb, #1d4ed8)", color: "#fff", padding: "16px" }}>
            <h3 style={{ fontSize: "20px", fontWeight: "bold", textAlign: "center" }}>📅 10 DAYS HISTORICAL CHART</h3>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ backgroundColor: "#000", color: "#fbbf24" }}>
                  <th
                    style={{
                      border: "2px solid #ccc",
                      padding: "8px",
                      textAlign: "left",
                      fontWeight: "bold",
                      backgroundColor: "#000",
                    }}
                  >
                    DATE
                  </th>
                  <th style={{ border: "2px solid #ccc", padding: "8px", textAlign: "center", fontWeight: "bold" }}>
                    GALI
                  </th>
                  <th style={{ border: "2px solid #ccc", padding: "8px", textAlign: "center", fontWeight: "bold" }}>
                    DISAWAR
                  </th>
                  <th style={{ border: "2px solid #ccc", padding: "8px", textAlign: "center", fontWeight: "bold" }}>
                    FARIDABAD
                  </th>
                  <th style={{ border: "2px solid #ccc", padding: "8px", textAlign: "center", fontWeight: "bold" }}>
                    GHAZIABAD
                  </th>
                </tr>
              </thead>
              <tbody>
                {historicalData.map((row, index) => (
                  <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#fef9e7" : "#fff" }}>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "8px",
                        fontWeight: "bold",
                        backgroundColor: "#fde047",
                      }}
                    >
                      {row.date}
                    </td>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "8px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "16px",
                        color: "#dc2626",
                      }}
                    >
                      {row.gali}
                    </td>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "8px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "16px",
                        color: "#dc2626",
                      }}
                    >
                      {row.disawar}
                    </td>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "8px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "16px",
                        color: "#dc2626",
                      }}
                    >
                      {row.faridabad}
                    </td>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "8px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "16px",
                        color: "#dc2626",
                      }}
                    >
                      {row.ghaziabad}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
