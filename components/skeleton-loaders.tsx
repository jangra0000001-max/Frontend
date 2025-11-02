"use client"

// Skeleton loader for Live Results
export function LiveResultsSkeleton() {
  return (
    <section className="font-sans bg-black text-white">
      <div className="text-center pt-6">
        <div className="h-6 w-48 bg-gray-700 rounded mx-auto mb-2 animate-pulse"></div>
        <div className="h-8 w-96 bg-gray-700 rounded mx-auto mb-3 animate-pulse"></div>
        <div className="my-6 mb-14">
          {[1, 2].map((i) => (
            <div key={i} className="mb-4">
              <div className="h-8 w-48 bg-gray-700 rounded mx-auto mb-2 animate-pulse"></div>
              <div className="h-10 w-20 bg-gray-700 rounded mx-auto mb-5 animate-pulse"></div>
            </div>
          ))}
        </div>
        <div className="bg-yellow-400 text-black py-2.5 min-w-[300px] mx-auto">
          <div className="h-6 w-32 bg-yellow-300 rounded mx-auto mb-1.5 animate-pulse"></div>
          <div className="h-4 w-24 bg-yellow-300 rounded mx-auto mb-2.5 animate-pulse"></div>
          <div className="h-8 w-48 bg-yellow-300 rounded mx-auto mb-2.5 animate-pulse"></div>
        </div>
        <div className="h-6 w-full bg-yellow-400 rounded-b-md mt-1.5 animate-pulse"></div>
      </div>
    </section>
  )
}

// Skeleton loader for Schedule
export function ScheduleSkeleton() {
  return (
    <div className="flex flex-row gap-5 mt-8 flex-wrap justify-evenly container mx-auto px-4">
      {[1, 2].map((i) => (
        <div key={i} className="bg-gradient-to-b from-gray-200 to-gray-300 border-2 border-dashed border-gray-400 rounded-xl w-80 p-6 shadow-md animate-pulse">
          <div className="h-4 w-full bg-gray-400 rounded mb-1"></div>
          <div className="h-6 w-48 bg-gray-400 rounded mx-auto mb-3"></div>
          <div className="space-y-2 mb-3">
            {[1, 2, 3, 4].map((j) => (
              <div key={j} className="h-4 w-full bg-gray-400 rounded"></div>
            ))}
          </div>
          <div className="h-20 w-full bg-gray-400 rounded mb-1"></div>
          <div className="h-12 w-full bg-gray-400 rounded"></div>
        </div>
      ))}
    </div>
  )
}

// Skeleton loader for Results Tables
export function ResultsTablesSkeleton() {
  return (
    <div className="min-h-screen bg-yellow-50 py-3">
      {[1, 2].map((tableNum) => (
        <div key={tableNum} className="max-w-7xl mx-auto my-10 px-2 sm:px-6 text-black">
          <div className="h-12 w-64 bg-yellow-200 rounded-t-lg mx-auto mb-4 animate-pulse"></div>
          <div className="overflow-x-auto rounded-b-lg shadow-lg">
            <table className="w-full border border-black bg-white rounded-b-lg">
              <thead>
                <tr className="bg-black text-white">
                  <th className="border border-black py-2 px-2">
                    <div className="h-4 w-24 bg-gray-600 rounded animate-pulse mx-auto"></div>
                  </th>
                  <th className="border border-black py-2 px-2">
                    <div className="h-4 w-24 bg-gray-600 rounded animate-pulse mx-auto"></div>
                  </th>
                  <th className="border border-black py-2 px-2">
                    <div className="h-4 w-24 bg-gray-600 rounded animate-pulse mx-auto"></div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((row) => (
                  <tr key={row} className={row % 2 === 0 ? "bg-yellow-50" : "bg-white"}>
                    <td className="border border-black px-2 py-2">
                      <div className="h-5 w-32 bg-gray-300 rounded animate-pulse"></div>
                      <div className="h-4 w-20 bg-gray-200 rounded animate-pulse mt-1"></div>
                    </td>
                    <td className="border border-black px-2 py-2 text-center">
                      <div className="h-6 w-12 bg-gray-300 rounded animate-pulse mx-auto"></div>
                    </td>
                    <td className="border border-black px-2 py-2 text-center">
                      <div className="h-6 w-12 bg-gray-300 rounded animate-pulse mx-auto"></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

// Skeleton loader for Game Schedule
export function GameScheduleSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-10 w-64 bg-yellow-200 rounded-lg mb-6 animate-pulse mx-auto"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white border-2 border-yellow-400 rounded-lg p-4 animate-pulse">
            <div className="h-6 w-32 bg-gray-300 rounded mb-2"></div>
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Skeleton loader for Historical Charts
export function HistoricalChartsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="h-10 w-80 bg-yellow-200 rounded-lg mb-6 animate-pulse mx-auto"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white border-2 border-black rounded-lg p-6 animate-pulse">
            <div className="h-8 w-48 bg-gray-300 rounded mb-4"></div>
            <div className="h-64 w-full bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  )
}
