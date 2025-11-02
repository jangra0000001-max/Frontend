export default function MainResultsTable() {
  const mainResults = [
    {
      game: "GALI",
      jan: "47",
      feb: "23",
      mar: "89",
      apr: "56",
      may: "12",
      jun: "78",
      jul: "34",
      aug: "90",
      sep: "45",
      oct: "67",
      nov: "21",
      dec: "83",
    },
    {
      game: "DISAWAR",
      jan: "23",
      feb: "67",
      mar: "45",
      apr: "89",
      may: "34",
      jun: "12",
      jul: "78",
      aug: "56",
      sep: "90",
      oct: "23",
      nov: "67",
      dec: "45",
    },
    {
      game: "FARIDABAD",
      jan: "89",
      feb: "34",
      mar: "12",
      apr: "78",
      may: "56",
      jun: "90",
      jul: "23",
      aug: "67",
      sep: "45",
      oct: "89",
      nov: "34",
      dec: "12",
    },
    {
      game: "GHAZIABAD",
      jan: "56",
      feb: "90",
      mar: "23",
      apr: "67",
      may: "45",
      jun: "89",
      jul: "34",
      aug: "12",
      sep: "78",
      oct: "56",
      nov: "90",
      dec: "23",
    },
  ]

  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

  return (
    <section style={{ padding: "32px 0", backgroundColor: "#fde047" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 16px" }}>
        <h2 style={{ fontSize: "32px", fontWeight: "bold", textAlign: "center", color: "#000", marginBottom: "32px" }}>
          📊 COMPLETE RESULTS TABLE 2025 📊
        </h2>

        <div style={{ backgroundColor: "#fff", border: "4px solid #000", borderRadius: "8px", overflow: "hidden" }}>
          <div style={{ backgroundColor: "#000", color: "#fbbf24", padding: "16px" }}>
            <h3 style={{ fontSize: "20px", textAlign: "center", fontWeight: "bold" }}>MONTHLY RESULTS CHART</h3>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(90deg, #dc2626, #b91c1c)", color: "#fff" }}>
                  <th style={{ border: "2px solid #000", padding: "12px", textAlign: "left", fontWeight: "bold" }}>
                    GAME NAME
                  </th>
                  {months.map((month) => (
                    <th
                      key={month}
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        minWidth: "80px",
                      }}
                    >
                      {month}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mainResults.map((row, index) => (
                  <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#fef3c7" : "#fff" }}>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        fontWeight: "bold",
                        fontSize: "16px",
                        backgroundColor: "#fbbf24",
                      }}
                    >
                      {row.game}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.jan}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.feb}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.mar}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.apr}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.may}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.jun}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                        backgroundColor: "#dcfce7",
                      }}
                    >
                      {row.jul}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.aug}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.sep}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.oct}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.nov}
                    </td>
                    <td
                      style={{
                        border: "2px solid #000",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: "18px",
                        color: "#dc2626",
                      }}
                    >
                      {row.dec}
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
