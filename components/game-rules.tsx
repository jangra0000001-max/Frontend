export default function GameRules() {
  const gameRules = [
    {
      title: "GALI GAME RULES",
      rules: [
        "Game opens at 11:45 PM daily",
        "Results declared at 12:45 AM",
        "Single digit betting available",
        "Jodi and Panna options included",
        "Minimum bet amount: ₹10",
        "Maximum payout: 90x your bet",
      ],
    },
    {
      title: "DISAWAR GAME RULES",
      rules: [
        "Morning game opens at 5:00 AM",
        "Results at 6:00 AM sharp",
        "All betting types accepted",
        "Historical data available",
        "Fast result declaration",
        "Trusted and verified results",
      ],
    },
  ]

  const bettingTypes = [
    { type: "SINGLE", description: "Bet on single digit (0-9)", payout: "9x" },
    { type: "JODI", description: "Two digit combination", payout: "90x" },
    { type: "PANNA", description: "Three digit combination", payout: "140x" },
    { type: "SANGAM", description: "Open + Close combination", payout: "900x" },
  ]

  return (
    <section id="rules" style={{ padding: "32px 0", background: "linear-gradient(180deg, #a855f7, #ec4899)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 16px" }}>
        <h2 style={{ fontSize: "32px", fontWeight: "bold", textAlign: "center", color: "#fff", marginBottom: "32px" }}>
          📋 COMPLETE GAME RULES & BETTING GUIDE 📋
        </h2>

        {/* Game Rules */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "24px",
            marginBottom: "32px",
          }}
        >
          {gameRules.map((game, index) => (
            <div
              key={index}
              style={{ backgroundColor: "#fff", border: "4px solid #000", borderRadius: "8px", overflow: "hidden" }}
            >
              <div style={{ background: "linear-gradient(90deg, #374151, #000)", color: "#fbbf24", padding: "16px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: "bold", display: "flex", alignItems: "center" }}>
                  <span style={{ marginRight: "8px" }}>ℹ️</span>
                  {game.title}
                </h3>
              </div>
              <div style={{ padding: "16px" }}>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {game.rules.map((rule, ruleIndex) => (
                    <li key={ruleIndex} style={{ display: "flex", alignItems: "flex-start", marginBottom: "8px" }}>
                      <span style={{ color: "#16a34a", marginRight: "8px" }}>✓</span>
                      <span style={{ fontSize: "14px", fontWeight: "500" }}>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Betting Types */}
        <div
          style={{
            backgroundColor: "#fff",
            border: "4px solid #000",
            borderRadius: "8px",
            overflow: "hidden",
            marginBottom: "32px",
          }}
        >
          <div style={{ background: "linear-gradient(90deg, #16a34a, #15803d)", color: "#fff", padding: "16px" }}>
            <h3
              style={{
                fontSize: "20px",
                fontWeight: "bold",
                textAlign: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ marginRight: "8px" }}>📈</span>
              BETTING TYPES & PAYOUTS
            </h3>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#000", color: "#fbbf24" }}>
                  <th style={{ border: "2px solid #ccc", padding: "16px", textAlign: "left", fontWeight: "bold" }}>
                    BET TYPE
                  </th>
                  <th style={{ border: "2px solid #ccc", padding: "16px", textAlign: "left", fontWeight: "bold" }}>
                    DESCRIPTION
                  </th>
                  <th style={{ border: "2px solid #ccc", padding: "16px", textAlign: "center", fontWeight: "bold" }}>
                    PAYOUT
                  </th>
                </tr>
              </thead>
              <tbody>
                {bettingTypes.map((bet, index) => (
                  <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#fef9e7" : "#fff" }}>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "16px",
                        fontWeight: "bold",
                        fontSize: "16px",
                        color: "#7c3aed",
                      }}
                    >
                      {bet.type}
                    </td>
                    <td style={{ border: "2px solid #ccc", padding: "16px", fontWeight: "500" }}>{bet.description}</td>
                    <td
                      style={{
                        border: "2px solid #ccc",
                        padding: "16px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#16a34a",
                      }}
                    >
                      {bet.payout}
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
