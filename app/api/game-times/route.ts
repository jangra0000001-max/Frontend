import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

// GET /api/game-times - Get all game times
export async function GET() {
  try {
    const db = await getDatabase()
    const gameTimes = await db.collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .sort({ game: 1 })
      .toArray()

    return NextResponse.json({ success: true, data: gameTimes })
  } catch (error) {
    console.error('Error fetching game times:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch game times' },
      { status: 500 }
    )
  }
}

// POST /api/game-times - Create or update game time
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { game, time } = body

    if (!game || !time) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: game and time' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    
    const gameTime = {
      game: game.toUpperCase().trim(),
      time,
      updatedAt: new Date(),
    }

    const result = await db.collection(COLLECTIONS.GAME_TIMES)
      .updateOne(
        { game: gameTime.game },
        { 
          $set: gameTime,
          $setOnInsert: { createdAt: new Date() }
        },
        { upsert: true }
      )

    return NextResponse.json({
      success: true,
      message: 'Game time saved successfully',
      data: gameTime
    })
  } catch (error) {
    console.error('Error saving game time:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to save game time' },
      { status: 500 }
    )
  }
}

// PUT /api/game-times - Bulk update game times
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { gameTimes } = body

    if (!Array.isArray(gameTimes)) {
      return NextResponse.json(
        { success: false, error: 'gameTimes must be an array' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const collection = db.collection(COLLECTIONS.GAME_TIMES)
    const now = new Date()

    // Update all game times
    const updatePromises = gameTimes.map(({ game, time }) => {
      if (!game || !time) return null
      
      return collection.updateOne(
        { game: game.toUpperCase().trim() },
        { 
          $set: { 
            game: game.toUpperCase().trim(),
            time,
            updatedAt: now
          },
          $setOnInsert: { createdAt: now }
        },
        { upsert: true }
      )
    })

    await Promise.all(updatePromises.filter(Boolean))

    return NextResponse.json({
      success: true,
      message: 'Game times updated successfully'
    })
  } catch (error) {
    console.error('Error updating game times:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update game times' },
      { status: 500 }
    )
  }
}

