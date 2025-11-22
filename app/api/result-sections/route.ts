import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

const INDIA_TIMEZONE = 'Asia/Kolkata'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: INDIA_TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

function formatDate(date = new Date()) {
  return dateFormatter.format(date)
}

// GET /api/result-sections - Get result sections (Part 1 and Part 2)
export async function GET() {
  try {
    const db = await getDatabase()
    const today = formatDate()
    
    // Get result sections settings
    let sections = await db.collection(COLLECTIONS.RESULT_SECTIONS)
      .findOne({ type: 'main_sections' })

    if (!sections) {
      // Create default sections if none exist
      const defaultSections = {
        type: 'main_sections',
        part1: [], // Array of result IDs for Part 1
        part2: [], // Array of result IDs for Part 2
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      const result = await db.collection(COLLECTIONS.RESULT_SECTIONS).insertOne(defaultSections)
      
      return NextResponse.json({ 
        success: true, 
        data: { 
          ...defaultSections, 
          _id: result.insertedId, 
          part1Results: [],
          part2Results: []
        }
      })
    }

    // Fetch the actual result documents for Part 1
    let part1Results: any[] = []
    if (sections.part1 && sections.part1.length > 0) {
      const { ObjectId } = await import('mongodb')
      const ids = sections.part1
        .filter((id: string) => id)
        .map((id: string) => new ObjectId(id))
      
      if (ids.length > 0) {
        part1Results = await db.collection(COLLECTIONS.RESULTS)
          .find({ _id: { $in: ids }, status: 'Published' })
          .toArray()

        const todaysResults = part1Results.filter(result => result.date === today)
        if (todaysResults.length > 0) {
          part1Results = todaysResults
        }
        
        // Sort by the order in part1 array
        const orderMap = new Map(sections.part1.map((id: string, index: number) => [id, index]))
        part1Results.sort((a, b) => {
          const aOrder = orderMap.get(a._id.toString()) ?? Infinity
          const bOrder = orderMap.get(b._id.toString()) ?? Infinity
          return aOrder - bOrder
        })
      }
    }

    // Fetch the actual result documents for Part 2
    let part2Results: any[] = []
    if (sections.part2 && sections.part2.length > 0) {
      const { ObjectId } = await import('mongodb')
      const ids = sections.part2
        .filter((id: string) => id)
        .map((id: string) => new ObjectId(id))
      
      if (ids.length > 0) {
        part2Results = await db.collection(COLLECTIONS.RESULTS)
          .find({ _id: { $in: ids }, status: 'Published' })
          .toArray()

        const todaysResults = part2Results.filter(result => result.date === today)
        if (todaysResults.length > 0) {
          part2Results = todaysResults
        }
        
        // Sort by the order in part2 array
        const orderMap = new Map(sections.part2.map((id: string, index: number) => [id, index]))
        part2Results.sort((a, b) => {
          const aOrder = orderMap.get(a._id.toString()) ?? Infinity
          const bOrder = orderMap.get(b._id.toString()) ?? Infinity
          return aOrder - bOrder
        })
      }
    }

    return NextResponse.json({ 
      success: true, 
      data: {
        ...sections,
        part1Results: part1Results,
        part2Results: part2Results
      }
    })
  } catch (error) {
    console.error('Error fetching result sections:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch result sections' },
      { status: 500 }
    )
  }
}

// PUT /api/result-sections - Update result sections
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { part, resultIds } = body

    // Validation
    if (!part || (part !== 'part1' && part !== 'part2')) {
      return NextResponse.json(
        { success: false, error: 'Invalid part. Must be "part1" or "part2"' },
        { status: 400 }
      )
    }

    if (!Array.isArray(resultIds)) {
      return NextResponse.json(
        { success: false, error: 'resultIds must be an array' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    // Get existing sections
    const existing = await db.collection(COLLECTIONS.RESULT_SECTIONS)
      .findOne({ type: 'main_sections' })

    const updateData: any = {
      updatedAt: new Date(),
    }

    if (existing) {
      // Update only the specified part
      updateData[part] = resultIds
      // Keep the other part unchanged
      if (part === 'part1') {
        updateData.part2 = existing.part2 || []
      } else {
        updateData.part1 = existing.part1 || []
      }
    } else {
      // Create new
      updateData.type = 'main_sections'
      updateData.part1 = part === 'part1' ? resultIds : []
      updateData.part2 = part === 'part2' ? resultIds : []
      updateData.createdAt = new Date()
    }

    const result = await db.collection(COLLECTIONS.RESULT_SECTIONS)
      .updateOne(
        { type: 'main_sections' },
        { 
          $set: updateData,
          $setOnInsert: {
            type: 'main_sections',
            createdAt: new Date(),
          }
        },
        { upsert: true }
      )

    return NextResponse.json({
      success: true,
      message: `Result section ${part} updated successfully`
    })
  } catch (error) {
    console.error('Error updating result sections:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update result sections' },
      { status: 500 }
    )
  }
}
