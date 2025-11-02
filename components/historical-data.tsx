import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function HistoricalData() {
  // Static yearly data to avoid hydration issues
  const yearlyData = [
    // 2024 Data
    { year: "2024", game: "GALI", data: ["47", "23", "89", "56", "12", "78", "34", "90", "45", "67", "21", "83"] },
    { year: "2024", game: "DISAWAR", data: ["23", "67", "45", "89", "34", "12", "78", "56", "90", "23", "67", "45"] },
    { year: "2024", game: "FARIDABAD", data: ["89", "34", "12", "78", "56", "90", "23", "67", "45", "89", "34", "12"] },
    { year: "2024", game: "GHAZIABAD", data: ["56", "90", "23", "67", "45", "89", "34", "12", "78", "56", "90", "23"] },
    {
      year: "2024",
      game: "DELHI BAZAAR",
      data: ["12", "78", "56", "90", "23", "67", "45", "89", "34", "12", "78", "56"],
    },
    {
      year: "2024",
      game: "SHRI GANESH",
      data: ["78", "56", "90", "23", "67", "45", "89", "34", "12", "78", "56", "90"],
    },

    // 2023 Data
    { year: "2023", game: "GALI", data: ["34", "78", "92", "15", "67", "43", "89", "26", "54", "71", "38", "95"] },
    { year: "2023", game: "DISAWAR", data: ["78", "34", "56", "92", "15", "67", "43", "89", "26", "54", "71", "38"] },
    { year: "2023", game: "FARIDABAD", data: ["92", "15", "67", "43", "89", "26", "54", "71", "38", "95", "62", "84"] },
    { year: "2023", game: "GHAZIABAD", data: ["15", "67", "43", "89", "26", "54", "71", "38", "95", "62", "84", "17"] },
    {
      year: "2023",
      game: "DELHI BAZAAR",
      data: ["67", "43", "89", "26", "54", "71", "38", "95", "62", "84", "17", "49"],
    },
    {
      year: "2023",
      game: "SHRI GANESH",
      data: ["43", "89", "26", "54", "71", "38", "95", "62", "84", "17", "49", "73"],
    },

    // 2022 Data
    { year: "2022", game: "GALI", data: ["65", "29", "84", "37", "91", "58", "23", "76", "42", "87", "14", "69"] },
    { year: "2022", game: "DISAWAR", data: ["29", "84", "37", "91", "58", "23", "76", "42", "87", "14", "69", "53"] },
    { year: "2022", game: "FARIDABAD", data: ["84", "37", "91", "58", "23", "76", "42", "87", "14", "69", "53", "96"] },
    { year: "2022", game: "GHAZIABAD", data: ["37", "91", "58", "23", "76", "42", "87", "14", "69", "53", "96", "28"] },
    {
      year: "2022",
      game: "DELHI BAZAAR",
      data: ["91", "58", "23", "76", "42", "87", "14", "69", "53", "96", "28", "75"],
    },
    {
      year: "2022",
      game: "SHRI GANESH",
      data: ["58", "23", "76", "42", "87", "14", "69", "53", "96", "28", "75", "41"],
    },
  ]

  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

  return (
    <section className="py-8 md:py-12 bg-gradient-to-r from-orange-400 to-yellow-400">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-black mb-8">🗂️ COMPLETE HISTORICAL DATABASE 🗂️</h2>

        <div className="space-y-8">
          {["2024", "2023", "2022"].map((year) => (
            <Card key={year} className="bg-white border-4 border-black shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <CardTitle className="text-2xl font-bold text-center">📊 YEAR {year} COMPLETE RESULTS</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-black text-yellow-400">
                        <th className="border-2 border-gray-300 p-2 text-left font-bold sticky left-0 bg-black min-w-[120px]">
                          GAME
                        </th>
                        {months.map((month) => (
                          <th key={month} className="border-2 border-gray-300 p-2 text-center font-bold min-w-[60px]">
                            {month}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {yearlyData
                        .filter((item) => item.year === year)
                        .map((row, index) => (
                          <tr key={index} className={index % 2 === 0 ? "bg-yellow-50" : "bg-white"}>
                            <td className="border-2 border-gray-300 p-2 font-bold bg-yellow-200 sticky left-0">
                              {row.game}
                            </td>
                            {row.data.map((result, monthIndex) => (
                              <td
                                key={monthIndex}
                                className="border-2 border-gray-300 p-2 text-center font-bold text-red-600"
                              >
                                {result}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Statistics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-green-500 to-green-700 text-white border-4 border-black">
            <CardContent className="p-6 text-center">
              <h3 className="text-2xl font-bold mb-4">🎯 MOST FREQUENT</h3>
              <div className="text-4xl font-bold mb-2">47</div>
              <p className="text-lg">Appeared 156 times</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500 to-red-700 text-white border-4 border-black">
            <CardContent className="p-6 text-center">
              <h3 className="text-2xl font-bold mb-4">🔥 HOT NUMBER</h3>
              <div className="text-4xl font-bold mb-2">23</div>
              <p className="text-lg">Last 7 days trend</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-700 text-white border-4 border-black">
            <CardContent className="p-6 text-center">
              <h3 className="text-2xl font-bold mb-4">❄️ COLD NUMBER</h3>
              <div className="text-4xl font-bold mb-2">91</div>
              <p className="text-lg">Rare appearance</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
