import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/highlights - Get highlighted results
export async function GET() {
  try {
    const db = await getDatabase()
    
    // Get highlighted results settings
    let highlights = await db.collection(COLLECTIONS.HIGHLIGHTS)
      .findOne({ type: 'main_highlights' })

    if (!highlights) {
      // Create default highlights if none exist
      const defaultHighlights = {
        type: 'main_highlights',
        resultIds: [], // Array of 2 result IDs
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      const result = await db.collection(COLLECTIONS.HIGHLIGHTS).insertOne(defaultHighlights)
      
      return NextResponse.json({ 
        success: true, 
        data: { ...defaultHighlights, _id: result.insertedId, results: [] }
      })
    }

    // Fetch the actual result documents if IDs are set
    let results: any[] = []
    if (highlights.resultIds && highlights.resultIds.length > 0) {
      const { ObjectId } = await import('mongodb')
      const ids = highlights.resultIds
        .filter((id: string) => id)
        .map((id: string) => new ObjectId(id))
      
      if (ids.length > 0) {
        results = await db.collection(COLLECTIONS.RESULTS)
          .find({ _id: { $in: ids } })
          .toArray()
      }
    }

    return NextResponse.json({ 
      success: true, 
      data: {
        ...highlights,
        results: results
      }
    })
  } catch (error) {
    console.error('Error fetching highlights:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch highlights' },
      { status: 500 }
    )
  }
}

// PUT /api/highlights - Update highlighted results
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { resultIds } = body

    // Validation - should be exactly 2 result IDs
    if (!resultIds || !Array.isArray(resultIds) || resultIds.length !== 2) {
      return NextResponse.json(
        { success: false, error: 'Must provide exactly 2 result IDs' },
        { status: 400 }
      )
    }

    // Validate that IDs are not empty
    if (resultIds.some((id: string) => !id)) {
      return NextResponse.json(
        { success: false, error: 'Result IDs cannot be empty' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const updateData = {
      resultIds: resultIds,
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.HIGHLIGHTS)
      .updateOne(
        { type: 'main_highlights' },
        { 
          $set: updateData,
          $setOnInsert: {
            type: 'main_highlights',
            createdAt: new Date(),
          }
        },
        { upsert: true }
      )

    return NextResponse.json({
      success: true,
      message: 'Highlights updated successfully'
    })
  } catch (error) {
    console.error('Error updating highlights:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update highlights' },
      { status: 500 }
    )
  }
}
