import { NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/latest-schedules - Get schedules
export async function GET() {
  try {
    const db = await getDatabase()
    
    const schedules = await db.collection(COLLECTIONS.SCHEDULES)
      .find({ isActive: true })
      .sort({ time: 1 })
      .toArray()

    return NextResponse.json({ 
      success: true, 
      data: schedules
    })
  } catch (error) {
    console.error('Error fetching schedules:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch schedules' },
      { status: 500 }
    )
  }
}
