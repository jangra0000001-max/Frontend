import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/schedules - Get all schedules
export async function GET() {
  try {
    const db = await getDatabase()
    const schedules = await db.collection(COLLECTIONS.SCHEDULES)
      .find({})
      .sort({ time: 1 })
      .toArray()

    return NextResponse.json({ success: true, data: schedules })
  } catch (error) {
    console.error('Error fetching schedules:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch schedules' },
      { status: 500 }
    )
  }
}

// POST /api/schedules - Create new schedule
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { game, time, isActive } = body

    // Validation
    if (!game || !time) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const newSchedule = {
      game,
      time,
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.SCHEDULES).insertOne(newSchedule)

    return NextResponse.json({
      success: true,
      data: { ...newSchedule, _id: result.insertedId },
      message: 'Schedule created successfully'
    })
  } catch (error) {
    console.error('Error creating schedule:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create schedule' },
      { status: 500 }
    )
  }
}
