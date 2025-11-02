import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/yearchart/[game]/[year] - Get year chart data for specific game and year
export async function GET(
  request: NextRequest,
  { params }: { params: { game: string; year: string } }
) {
  try {
    const { game, year } = params
    
    if (!game || !year) {
      return NextResponse.json(
        { success: false, error: 'Game and year are required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Find year chart data
    const yearChart = await db.collection(COLLECTIONS.YEAR_CHARTS)
      .findOne({ 
        game: game.toLowerCase(), 
        year: year 
      })

    if (!yearChart) {
      // Return empty chart structure if no data exists
      const emptyChart = generateEmptyChart()
      return NextResponse.json({ 
        success: true, 
        data: {
          game: game.toLowerCase(),
          year: year,
          chartData: emptyChart,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      })
    }

    return NextResponse.json({ success: true, data: yearChart })
  } catch (error) {
    console.error('Error fetching year chart:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch year chart' },
      { status: 500 }
    )
  }
}

// POST /api/yearchart/[game]/[year] - Create or update year chart data
export async function POST(
  request: NextRequest,
  { params }: { params: { game: string; year: string } }
) {
  try {
    const { game, year } = params
    const body = await request.json()
    const { chartData } = body

    if (!game || !year) {
      return NextResponse.json(
        { success: false, error: 'Game and year are required' },
        { status: 400 }
      )
    }

    if (!chartData || !Array.isArray(chartData)) {
      return NextResponse.json(
        { success: false, error: 'Chart data is required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const yearChartData = {
      game: game.toLowerCase(),
      year: year,
      chartData: chartData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Upsert (update or insert) the year chart data
    const result = await db.collection(COLLECTIONS.YEAR_CHARTS)
      .updateOne(
        { game: game.toLowerCase(), year: year },
        { $set: yearChartData },
        { upsert: true }
      )

    return NextResponse.json({
      success: true,
      data: yearChartData,
      message: 'Year chart data saved successfully'
    })
  } catch (error) {
    console.error('Error saving year chart:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to save year chart' },
      { status: 500 }
    )
  }
}

// Helper function to generate empty chart structure
function generateEmptyChart() {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  
  return Array.from({ length: 31 }, (_, i) => {
    const row = []
    row.push(i + 1 < 10 ? `0${i + 1}` : `${i + 1}`) // Day number
    for (let j = 0; j < months.length; j++) {
      row.push("-") // Empty cells
    }
    return row
  })
}
