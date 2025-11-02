import { NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/latest-yearcharts - Get year charts (lowest priority - fetch last)
export async function GET() {
  try {
    const db = await getDatabase()
    
    const yearCharts = await db.collection(COLLECTIONS.YEAR_CHARTS)
      .find({})
      .sort({ game: 1, year: -1 })
      .toArray()

    // Get unique games and years for charts
    const gamesWithYears = yearCharts.reduce((acc: any, chart: any) => {
      if (!acc[chart.game]) {
        acc[chart.game] = []
      }
      if (!acc[chart.game].includes(chart.year)) {
        acc[chart.game].push(chart.year)
      }
      return acc
    }, {})

    return NextResponse.json({ 
      success: true, 
      data: {
        yearCharts,
        gamesWithYears
      }
    })
  } catch (error) {
    console.error('Error fetching year charts:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch year charts' },
      { status: 500 }
    )
  }
}
