import { NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/latest-results - Get latest results (priority fetch)
export async function GET() {
  try {
    const db = await getDatabase()
    
    // Get today's results
    const todaysResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ 
        date: new Date().toLocaleDateString('en-GB'),
        status: 'Published' 
      })
      .sort({ time: 1 })
      .toArray()
    
    // Get yesterday's results
    const yesterdaysResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ 
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleDateString('en-GB'),
        status: 'Published' 
      })
      .sort({ time: 1 })
      .toArray()
    
    // Get latest results (most recent)
    const latestResults = await db.collection(COLLECTIONS.RESULTS)
      .find({ status: 'Published' })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray()

    return NextResponse.json({ 
      success: true, 
      data: {
        todaysResults,
        yesterdaysResults,
        latestResults
      }
    })
  } catch (error) {
    console.error('Error fetching latest results:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch latest results' },
      { status: 500 }
    )
  }
}
