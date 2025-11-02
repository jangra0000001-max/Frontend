import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET /api/results/[id] - Get single result
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    const result = await db.collection(COLLECTIONS.RESULTS)
      .findOne({ _id: new ObjectId(params.id) })

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Result not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error('Error fetching result:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch result' },
      { status: 500 }
    )
  }
}

// PUT /api/results/[id] - Update result
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { game, todayResult, time, date } = body

    // Validation
    if (!game || !todayResult || !time || !date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Keep the original yesterdayResult (don't allow editing)
    const existingResult = await db.collection(COLLECTIONS.RESULTS)
      .findOne({ _id: new ObjectId(params.id) })

    if (!existingResult) {
      return NextResponse.json(
        { success: false, error: 'Result not found' },
        { status: 404 }
      )
    }

    const updateData = {
      game,
      yesterdayResult: existingResult.yesterdayResult, // Keep original
      todayResult,
      time,
      date,
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.RESULTS)
      .updateOne(
        { _id: new ObjectId(params.id) },
        { $set: updateData }
      )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Result not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Result updated successfully'
    })
  } catch (error) {
    console.error('Error updating result:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update result' },
      { status: 500 }
    )
  }
}

// DELETE /api/results/[id] - Delete result
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDatabase()
    const result = await db.collection(COLLECTIONS.RESULTS)
      .deleteOne({ _id: new ObjectId(params.id) })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Result not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Result deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting result:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete result' },
      { status: 500 }
    )
  }
}
