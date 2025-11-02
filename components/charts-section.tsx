import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ChartsSection() {
  const chartData = [
    { date: "27/07", gali: "47", disawar: "23", faridabad: "89", ghaziabad: "56" },
    { date: "26/07", gali: "12", disawar: "78", faridabad: "34", ghaziabad: "90" },
    { date: "25/07", gali: "65", disawar: "43", faridabad: "21", ghaziabad: "87" },
    { date: "24/07", gali: "98", disawar: "16", faridabad: "52", ghaziabad: "74" },
    { date: "23/07", gali: "31", disawar: "69", faridabad: "85", ghaziabad: "42" },
  ]

  return (
    <section id="charts" className="py-8 md:py-12">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-black mb-8">Results Chart</h2>

        <Card className="bg-white border-2 border-black">
          <CardHeader>
            <CardTitle className="text-center">Weekly Results Chart</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-black text-yellow-400">
                    <th className="border border-gray-300 p-2 text-left">Date</th>
                    <th className="border border-gray-300 p-2 text-center">Gali</th>
                    <th className="border border-gray-300 p-2 text-center">Disawar</th>
                    <th className="border border-gray-300 p-2 text-center">Faridabad</th>
                    <th className="border border-gray-300 p-2 text-center">Ghaziabad</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((row, index) => (
                    <tr key={index} className={index % 2 === 0 ? "bg-yellow-100" : "bg-white"}>
                      <td className="border border-gray-300 p-2 font-semibold">{row.date}</td>
                      <td className="border border-gray-300 p-2 text-center font-bold text-red-600">{row.gali}</td>
                      <td className="border border-gray-300 p-2 text-center font-bold text-red-600">{row.disawar}</td>
                      <td className="border border-gray-300 p-2 text-center font-bold text-red-600">{row.faridabad}</td>
                      <td className="border border-gray-300 p-2 text-center font-bold text-red-600">{row.ghaziabad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
