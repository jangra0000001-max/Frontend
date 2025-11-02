import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/schedule-cards - Get all schedule cards
export async function GET() {
  try {
    const db = await getDatabase()
    const scheduleCards = await db.collection(COLLECTIONS.SCHEDULE_CARDS)
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ success: true, data: scheduleCards })
  } catch (error) {
    console.error('Error fetching schedule cards:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch schedule cards' },
      { status: 500 }
    )
  }
}

// POST /api/schedule-cards - Create new schedule card
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, whatsapp, times, rate } = body

    // Validation
    if (!name || !whatsapp || !times || !Array.isArray(times) || times.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const newScheduleCard = {
      name,
      whatsapp,
      times,
      rate: rate || ["जोडी रे 10---960", "ओपन रे 100---960"],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.SCHEDULE_CARDS).insertOne(newScheduleCard)

    return NextResponse.json({
      success: true,
      data: { ...newScheduleCard, _id: result.insertedId },
      message: 'Schedule card created successfully'
    })
  } catch (error) {
    console.error('Error creating schedule card:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create schedule card' },
      { status: 500 }
    )
  }
}
