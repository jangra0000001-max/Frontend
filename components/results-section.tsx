import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ResultsSection() {
  const results = [
    { game: "Gali", result: "47", time: "11:45 PM" },
    { game: "Disawar", result: "23", time: "05:00 AM" },
    { game: "Faridabad", result: "89", time: "06:00 PM" },
    { game: "Ghaziabad", result: "56", time: "08:00 PM" },
  ]

  return (
    <section id="results" className="py-8 md:py-12 bg-yellow-300">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-black mb-8">Latest Results</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {results.map((item, index) => (
            <Card key={index} className="bg-white border-2 border-black">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">{item.game}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold text-red-600 mb-2">{item.result}</div>
                <p className="text-sm text-gray-600">{item.time}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
