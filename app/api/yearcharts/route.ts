import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/yearcharts - Get all available year charts
export async function GET() {
  try {
    const db = await getDatabase()
    
    // Get all year charts
    const yearCharts = await db.collection(COLLECTIONS.YEAR_CHARTS)
      .find({})
      .sort({ game: 1, year: -1 })
      .toArray()

    // Group by game and get unique years
    const gamesWithYears = yearCharts.reduce((acc: any, chart: any) => {
      if (!acc[chart.game]) {
        acc[chart.game] = []
      }
      if (!acc[chart.game].includes(chart.year)) {
        acc[chart.game].push(chart.year)
      }
      return acc
    }, {})

    // Get all unique games and years
    const allGames = [...new Set(yearCharts.map((chart: any) => chart.game))]
    const allYears = [...new Set(yearCharts.map((chart: any) => chart.year))].sort((a, b) => b.localeCompare(a))

    // Create chart matrix
    const chartMatrix = allGames.map(game => ({
      game,
      years: gamesWithYears[game] || [],
      slug: game.toLowerCase().replace(/\s+/g, '-')
    }))

    return NextResponse.json({
      success: true,
      data: {
        yearCharts,
        gamesWithYears,
        chartMatrix,
        allGames,
        allYears,
        stats: {
          totalCharts: yearCharts.length,
          totalGames: allGames.length,
          totalYears: allYears.length,
        }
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

// POST /api/yearcharts - Create new year chart
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { game, year, chartData } = body

    if (!game || !year) {
      return NextResponse.json(
        { success: false, error: 'Game and year are required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Check if chart already exists
    const existingChart = await db.collection(COLLECTIONS.YEAR_CHARTS)
      .findOne({ game: game.toLowerCase(), year })

    if (existingChart) {
      return NextResponse.json(
        { success: false, error: 'Chart already exists for this game and year' },
        { status: 409 }
      )
    }

    // Generate empty chart if no data provided
    const emptyChart = chartData || Array.from({ length: 31 }, (_, i) => {
      const row = []
      row.push(i + 1 < 10 ? `0${i + 1}` : `${i + 1}`)
      for (let j = 0; j < 12; j++) {
        row.push("-")
      }
      return row
    })

    const newChart = {
      game: game.toLowerCase(),
      year,
      chartData: emptyChart,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.YEAR_CHARTS).insertOne(newChart)

    return NextResponse.json({
      success: true,
      data: { ...newChart, _id: result.insertedId },
      message: 'Year chart created successfully'
    })
  } catch (error) {
    console.error('Error creating year chart:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create year chart' },
      { status: 500 }
    )
  }
}
