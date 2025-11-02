import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/results - Get all results
export async function GET() {
  try {
    const db = await getDatabase()
    const results = await db.collection(COLLECTIONS.RESULTS)
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ success: true, data: results })
  } catch (error) {
    console.error('Error fetching results:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch results' },
      { status: 500 }
    )
  }
}

// POST /api/results - Create new result
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { game, yesterdayResult, todayResult, time, date } = body

    // Validation
    if (!game || !todayResult || !time || !date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Auto-fill yesterday's result from previous entry of the same game
    const previousResult = await db.collection(COLLECTIONS.RESULTS)
      .findOne({ game }, { sort: { createdAt: -1 } })
    
    const finalYesterdayResult = previousResult ? previousResult.todayResult : "N/A"

    const newResult = {
      game,
      yesterdayResult: finalYesterdayResult,
      todayResult,
      time,
      date,
      status: "Published",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.RESULTS).insertOne(newResult)

    return NextResponse.json({
      success: true,
      data: { ...newResult, _id: result.insertedId },
      message: 'Result created successfully'
    })
  } catch (error) {
    console.error('Error creating result:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create result' },
      { status: 500 }
    )
  }
}
