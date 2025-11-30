import { NextRequest, NextResponse } from 'next/server'
import { getDatabase, COLLECTIONS } from '@/lib/mongodb'

export async function GET() {
  try {
    const db = await getDatabase()
    const gameTimes = await db
      .collection(COLLECTIONS.GAME_TIMES)
      .find({})
      .sort({ game: 1 })
      .toArray()

    return NextResponse.json({ success: true, data: gameTimes })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch game times' },
      { status: 500 }
    )
  }
}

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
    const normalizedGame = game.toUpperCase().trim()

    const gameTime = {
      game: normalizedGame,
      time,
      updatedAt: new Date(),
    }

    await db.collection(COLLECTIONS.GAME_TIMES).updateOne(
      { game: normalizedGame },
      {
        $set: gameTime,
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true }
    )

    return NextResponse.json({
      success: true,
      message: 'Game time saved successfully',
      data: gameTime,
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to save game time' },
      { status: 500 }
    )
  }
}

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

    const updatePromises = gameTimes.map(({ game, time }) => {
      if (!game || !time) return null
      const formattedGame = game.toUpperCase().trim()

      return collection.updateOne(
        { game: formattedGame },
        {
          $set: { game: formattedGame, time, updatedAt: now },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      )
    })

    await Promise.all(updatePromises.filter(Boolean))

    return NextResponse.json({
      success: true,
      message: 'Game times updated successfully',
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to update game times' },
      { status: 500 }
    )
  }
}
