import { Card, CardContent } from "@/components/ui/card"

export default function Hero() {
  return (
    <section className="py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">Live Satta King Results</h2>
          <p className="text-lg text-black/80 max-w-2xl mx-auto">
            Get the fastest and most accurate Satta King results with detailed charts and analysis
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-black text-yellow-400 border-yellow-400">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-bold mb-2">Today's Result</h3>
              <div className="text-3xl font-bold">47</div>
              <p className="text-sm mt-2">Updated: 10:30 PM</p>
            </CardContent>
          </Card>

          <Card className="bg-black text-yellow-400 border-yellow-400">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-bold mb-2">Gali Result</h3>
              <div className="text-3xl font-bold">23</div>
              <p className="text-sm mt-2">Updated: 11:45 PM</p>
            </CardContent>
          </Card>

          <Card className="bg-black text-yellow-400 border-yellow-400">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-bold mb-2">Disawar Result</h3>
              <div className="text-3xl font-bold">89</div>
              <p className="text-sm mt-2">Updated: 05:00 AM</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
