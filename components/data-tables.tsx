import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function DataTables() {
  const gameData = [
    { game: "Gali", open: "11:45 PM", close: "12:45 AM", status: "Active" },
    { game: "Disawar", open: "05:00 AM", close: "06:00 AM", status: "Active" },
    { game: "Faridabad", open: "06:00 PM", close: "07:00 PM", status: "Active" },
    { game: "Ghaziabad", open: "08:00 PM", close: "09:00 PM", status: "Active" },
    { game: "Delhi Bazar", open: "01:00 PM", close: "02:00 PM", status: "Closed" },
    { game: "Shri Ganesh", open: "04:00 PM", close: "05:00 PM", status: "Active" },
  ]

  return (
    <section id="games" className="py-8 md:py-12 bg-yellow-300">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-black mb-8">Game Schedule</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white border-2 border-black">
            <CardHeader>
              <CardTitle>Game Timings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-black text-yellow-400">
                      <th className="border border-gray-300 p-2 text-left">Game</th>
                      <th className="border border-gray-300 p-2 text-center">Open</th>
                      <th className="border border-gray-300 p-2 text-center">Close</th>
                      <th className="border border-gray-300 p-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gameData.map((game, index) => (
                      <tr key={index} className={index % 2 === 0 ? "bg-yellow-100" : "bg-white"}>
                        <td className="border border-gray-300 p-2 font-semibold">{game.game}</td>
                        <td className="border border-gray-300 p-2 text-center">{game.open}</td>
                        <td className="border border-gray-300 p-2 text-center">{game.close}</td>
                        <td className="border border-gray-300 p-2 text-center">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              game.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {game.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-2 border-black">
            <CardHeader>
              <CardTitle>Important Notice</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  <strong>Disclaimer:</strong> This website is for entertainment purposes only. Gambling is illegal in
                  many jurisdictions.
                </div>
                <ul className="list-disc list-inside space-y-2">
                  <li>Results are updated in real-time</li>
                  <li>All timings are in IST (Indian Standard Time)</li>
                  <li>Check local laws before participating</li>
                  <li>Play responsibly and within your limits</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
