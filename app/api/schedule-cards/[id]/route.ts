import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET /api/schedule-cards/[id] - Get single schedule card
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    const scheduleCard = await db.collection(COLLECTIONS.SCHEDULE_CARDS)
      .findOne({ _id: new ObjectId(params.id) })

    if (!scheduleCard) {
      return NextResponse.json(
        { success: false, error: 'Schedule card not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: scheduleCard })
  } catch (error) {
    console.error('Error fetching schedule card:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch schedule card' },
      { status: 500 }
    )
  }
}

// PUT /api/schedule-cards/[id] - Update schedule card
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    
    const updateData = {
      name,
      whatsapp,
      times,
      rate: rate || ["जोडी रे 10---960", "ओपन रे 100---960"],
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.SCHEDULE_CARDS)
      .updateOne(
        { _id: new ObjectId(params.id) },
        { $set: updateData }
      )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Schedule card not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Schedule card updated successfully'
    })
  } catch (error) {
    console.error('Error updating schedule card:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update schedule card' },
      { status: 500 }
    )
  }
}

// DELETE /api/schedule-cards/[id] - Delete schedule card
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    const result = await db.collection(COLLECTIONS.SCHEDULE_CARDS)
      .deleteOne({ _id: new ObjectId(params.id) })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Schedule card not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Schedule card deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting schedule card:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete schedule card' },
      { status: 500 }
    )
  }
}
